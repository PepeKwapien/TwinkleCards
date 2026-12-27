import { EnvironmentInjector, Injectable, OnDestroy, runInInjectionContext } from '@angular/core';
import {
    Firestore,
    Transaction,
    Unsubscribe,
    arrayRemove,
    arrayUnion,
    collection,
    deleteDoc,
    doc,
    getDoc,
    onSnapshot,
    runTransaction,
    setDoc,
    updateDoc,
    waitForPendingWrites
} from '@angular/fire/firestore';
import { CollectionDocument } from 'src/app/models/documents/collection.document';
import { BehaviorSubject, Observable } from 'rxjs';
import { IBaseFlashcard } from 'src/app/models/documents/flashcards/base-flashcard.interface';
import { IDefinitionFlashcard } from 'src/app/models/documents/flashcards/definition-flashcard.interface';
import { ITranslationFlashcard } from 'src/app/models/documents/flashcards/translation-flashcard.interface';
import { CollectionInputs } from 'src/app/types/collection-inputs.type';
import { FlashcardUpdate } from 'src/app/types/flashcard-import.type';
import { applyUpdates } from 'src/app/helpers/flashcard.helper';

@Injectable({
    providedIn: 'root'
})
export class CollectionRepositoryService implements OnDestroy {
    private _collectionName = 'collections';
    private _collectionChangesUnsubscribe: Unsubscribe | undefined;
    private _collectionSubject: BehaviorSubject<CollectionDocument | undefined>;

    public get collection$(): Observable<CollectionDocument | undefined> {
        return this._collectionSubject;
    }

    constructor(private _firestore: Firestore, private _injector: EnvironmentInjector) {
        this._collectionSubject = new BehaviorSubject<CollectionDocument | undefined>(undefined);
    }

    ngOnDestroy(): void {
        this.stopCollectionChangesListener();
    }

    /** Give the id of a collection from an earlier attempt to replace it instead of creating another one. */
    public async createCollection(
        ownerId: string,
        collectionInputs: CollectionInputs,
        flashcards: IBaseFlashcard[] = [],
        collectionId?: string
    ): Promise<string> {
        const collectionDocument = CollectionDocument.FromCollectionInputs(ownerId, collectionInputs);
        collectionDocument.flashcards = flashcards;

        const collections = collection(this._firestore, this._collectionName);
        const docRef = collectionId ? doc(collections, collectionId) : doc(collections);
        await setDoc(docRef, { ...collectionDocument });

        return docRef.id;
    }

    public setupCollectionChangesListener(collectionId: string): void {
        // Without the injection context, changes can arrive outside the Angular zone and the screen does not update
        this._collectionChangesUnsubscribe = runInInjectionContext(this._injector, () =>
            onSnapshot(doc(this._firestore, this._collectionName, collectionId), (document) =>
                this._collectionSubject.next(document.data() as CollectionDocument)
            )
        );
    }

    public stopCollectionChangesListener(): void {
        if (this._collectionChangesUnsubscribe !== undefined) {
            this._collectionSubject.next(undefined);
            this._collectionChangesUnsubscribe();
        }
    }

    public async readCollection(collectionId: string): Promise<CollectionDocument | undefined> {
        const document = await runInInjectionContext(this._injector, () =>
            getDoc(doc(this._firestore, this._collectionName, collectionId))
        );

        return document.data() as CollectionDocument | undefined;
    }

    public async updateCollection(collectionId: string, collectionInputs: CollectionInputs): Promise<void> {
        await updateDoc(doc(this._firestore, this._collectionName, collectionId), {
            name: collectionInputs.name,
            description: collectionInputs.description,
            isPublic: collectionInputs.isPublic
        });
    }

    public async deleteCollection(collectionId: string): Promise<void> {
        await deleteDoc(doc(this._firestore, this._collectionName, collectionId));
    }

    public async createFlashcard(collectionId: string, flashcard: IBaseFlashcard): Promise<void> {
        await updateDoc(doc(this._firestore, this._collectionName, collectionId), { flashcards: arrayUnion(flashcard) });
    }

    /** Adds all the flashcards in one write. Those already stored are kept, also when they were added in another tab. */
    public async createFlashcards(collectionId: string, flashcards: IBaseFlashcard[]): Promise<void> {
        await updateDoc(doc(this._firestore, this._collectionName, collectionId), { flashcards: arrayUnion(...flashcards) });
    }

    /**
     * Updates and adds flashcards in one write, starting from what the server has at that moment.
     * Everything else that was changed in another tab is kept. It can be repeated after a failure.
     */
    public async updateFlashcards(
        collectionId: string,
        updates: FlashcardUpdate[],
        newFlashcards: IBaseFlashcard[]
    ): Promise<void> {
        const reference = doc(this._firestore, this._collectionName, collectionId);

        const update = async (transaction: Transaction) => {
            const collection = (await transaction.get(reference)).data() as CollectionDocument | undefined;

            if (!collection) {
                throw new Error('The collection does not exist');
            }

            const storedIds = new Set(collection.flashcards.map(({ id }) => id));
            const flashcardsToAdd = newFlashcards.filter(({ id }) => !storedIds.has(id));
            transaction.update(reference, { flashcards: [...applyUpdates(collection.flashcards, updates), ...flashcardsToAdd] });
        };

        // An earlier edit that has not reached the server yet would undo this one, because it replaces all the flashcards
        await runInInjectionContext(this._injector, () => waitForPendingWrites(this._firestore));

        try {
            await runInInjectionContext(this._injector, () => runTransaction(this._firestore, update));
        } catch (error) {
            if ((error as { code?: string }).code !== 'unavailable') {
                throw error;
            }

            // Firestore holds other writes back until the device is online again, but a transaction fails after a few seconds
            await this.updateFlashcards(collectionId, updates, newFlashcards);
        }
    }

    public async updateFlashcard(collectionId: string, flashcard: IBaseFlashcard): Promise<void> {
        const currentCollection = this._collectionSubject.value as CollectionDocument;
        const currentCollectionFlashcards = currentCollection.flashcards;
        const currentCollectionType = currentCollection.type;

        const matchingFlashcard = currentCollectionFlashcards.find((browsedFlashcard) => browsedFlashcard.id === flashcard.id);

        if (!matchingFlashcard) {
            return;
        }

        if (currentCollectionType === 'definition') {
            const definitionFlashcard = flashcard as IDefinitionFlashcard;

            (matchingFlashcard as IDefinitionFlashcard).term = definitionFlashcard.term;
            (matchingFlashcard as IDefinitionFlashcard).definition = definitionFlashcard.definition;
        } else {
            const translationFlashcard = flashcard as ITranslationFlashcard;

            (matchingFlashcard as ITranslationFlashcard).word = translationFlashcard.word;
            (matchingFlashcard as ITranslationFlashcard).sentence = translationFlashcard.sentence;
            (matchingFlashcard as ITranslationFlashcard).translation = translationFlashcard.translation;
            (matchingFlashcard as ITranslationFlashcard).translatedSentence = translationFlashcard.translatedSentence;
        }

        await updateDoc(doc(this._firestore, this._collectionName, collectionId), {
            flashcards: currentCollectionFlashcards
        });
    }

    public async deleteFlashcard(collectionId: string, flashcard: IBaseFlashcard): Promise<void> {
        await updateDoc(doc(this._firestore, this._collectionName, collectionId), { flashcards: arrayRemove(flashcard) });
    }

    public async markFlashcard(collectionId: string, flashcardId: string): Promise<void> {
        await updateDoc(doc(this._firestore, this._collectionName, collectionId), { markedFlashcards: arrayUnion(flashcardId) });
    }

    public async unmarkFlashcard(collectionId: string, flashcardId: string): Promise<void> {
        await updateDoc(doc(this._firestore, this._collectionName, collectionId), { markedFlashcards: arrayRemove(flashcardId) });
    }

    public async clearAllMarked(collectionId: string): Promise<void> {
        await updateDoc(doc(this._firestore, this._collectionName, collectionId), { markedFlashcards: [] });
    }
}
