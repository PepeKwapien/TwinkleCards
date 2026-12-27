import { EnvironmentInjector, NgZone } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { doc, Firestore, setDoc } from '@angular/fire/firestore';
import { filter, firstValueFrom, map, skip } from 'rxjs';
import { CollectionDocument } from 'src/app/models/documents/collection.document';
import { IBaseFlashcard } from 'src/app/models/documents/flashcards/base-flashcard.interface';
import { createDefinitionFlashcard, createTranslationFlashcard, OWNER_ID } from 'src/app/testing/firebase-fakes';
import { createOfflineFirestore } from 'src/app/testing/offline-firestore';
import { CollectionType } from 'src/app/types/collection-type.type';
import { CollectionRepositoryService } from './collection-repository.service';

describe('CollectionRepositoryService', () => {
    let firestore: Firestore;
    let destroy: () => Promise<void>;
    let service: CollectionRepositoryService;

    beforeEach(async () => {
        ({ firestore, destroy } = await createOfflineFirestore());
        service = new CollectionRepositoryService(firestore, TestBed.inject(EnvironmentInjector));
    });

    afterEach(async () => {
        service.ngOnDestroy();
        await destroy();
    });

    const collectionWhen = (condition: (collection: CollectionDocument) => boolean) =>
        firstValueFrom(
            service.collection$.pipe(
                filter((collection): collection is CollectionDocument => collection !== undefined && condition(collection))
            )
        );

    async function store(type: CollectionType, flashcards: IBaseFlashcard[]) {
        const collection = new CollectionDocument('Deck', OWNER_ID, false, type, null);
        collection.flashcards = flashcards;
        setDoc(doc(firestore, 'collections', 'c1'), { ...collection });
        service.setupCollectionChangesListener('c1');
        await collectionWhen(() => true);
    }

    it('delivers changes inside the Angular zone, so that the screen updates', async () => {
        const isInZone = firstValueFrom(service.collection$.pipe(skip(1), map(() => NgZone.isInAngularZone())));
        await store('definition', []);

        expect(await isInZone).toBeTrue();
    });

    it('adds and deletes a flashcard', async () => {
        const [first, second] = [createDefinitionFlashcard('1'), createDefinitionFlashcard('2')];
        await store('definition', [first]);

        service.createFlashcard('c1', second);
        expect((await collectionWhen(({ flashcards }) => flashcards.length === 2)).flashcards).toEqual([first, second]);

        service.deleteFlashcard('c1', first);
        expect((await collectionWhen(({ flashcards }) => flashcards.length === 1)).flashcards).toEqual([second]);
    });

    it('edits only the matching definition flashcard', async () => {
        const [first, second] = [createDefinitionFlashcard('1'), createDefinitionFlashcard('2')];
        await store('definition', [first, second]);

        const edited = createDefinitionFlashcard('2', 'new term', 'new definition');
        service.updateFlashcard('c1', edited);

        service.stopCollectionChangesListener();
        service.setupCollectionChangesListener('c1');
        expect((await collectionWhen(() => true)).flashcards).toEqual([first, edited]);
    });

    it('edits every field of a translation flashcard', async () => {
        await store('translation', [createTranslationFlashcard('1')]);

        const edited = { ...createTranslationFlashcard('1', 'neko', 'cat'), sentence: 'neko desu', translatedSentence: 'a cat' };
        service.updateFlashcard('c1', edited);

        service.stopCollectionChangesListener();
        service.setupCollectionChangesListener('c1');
        expect((await collectionWhen(() => true)).flashcards).toEqual([edited]);
    });

    it('marks, unmarks and clears flashcards', async () => {
        await store('definition', [createDefinitionFlashcard('1'), createDefinitionFlashcard('2')]);

        service.markFlashcard('c1', '1');
        service.markFlashcard('c1', '2');
        await collectionWhen(({ markedFlashcards }) => markedFlashcards.join() === '1,2');
        service.unmarkFlashcard('c1', '1');
        await collectionWhen(({ markedFlashcards }) => markedFlashcards.join() === '2');
        service.clearAllMarked('c1');
        expect((await collectionWhen(({ markedFlashcards }) => markedFlashcards.length === 0)).flashcards.length).toBe(2);
    });
});
