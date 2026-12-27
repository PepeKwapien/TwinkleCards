import { EnvironmentInjector, NgZone } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { arrayUnion, doc, Firestore, setDoc, updateDoc } from '@angular/fire/firestore';
import { filter, firstValueFrom, map, skip } from 'rxjs';
import { CollectionDocument } from 'src/app/models/documents/collection.document';
import { IBaseFlashcard } from 'src/app/models/documents/flashcards/base-flashcard.interface';
import { createDefinitionFlashcard, createTranslationFlashcard, OWNER_ID } from 'src/app/testing/firebase-fakes';
import { FakeFirestoreServer } from 'src/app/testing/fake-firestore-server';
import { createOfflineFirestore } from 'src/app/testing/offline-firestore';
import { CollectionInputs } from 'src/app/types/collection-inputs.type';
import { CollectionType } from 'src/app/types/collection-type.type';
import { FlashcardUpdate } from 'src/app/types/flashcard-import.type';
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

    it('adds many flashcards in one change and keeps the others and their marks', async () => {
        const existing = createTranslationFlashcard('existing');
        await store('translation', [existing]);
        service.markFlashcard('c1', 'existing');
        // Stored by another tab, so this service has not seen it yet
        const other = createTranslationFlashcard('other');
        const imported = Array.from({ length: 1000 }, (_, index) => createTranslationFlashcard(`${index}`));
        const lengths: (number | undefined)[] = [];
        const subscription = service.collection$.subscribe((collection) => lengths.push(collection?.flashcards.length));

        updateDoc(doc(firestore, 'collections', 'c1'), { flashcards: arrayUnion(other) });
        service.createFlashcards('c1', imported);
        // Repeated, as after a failure
        service.createFlashcards('c1', imported);

        const collection = await collectionWhen(({ flashcards }) => flashcards.length > 2);
        subscription.unsubscribe();
        expect(collection.flashcards).toEqual([existing, other, ...imported]);
        expect(collection.markedFlashcards).toEqual(['existing']);
        expect(lengths.every((length) => length! <= 2 || length === 1002)).toBeTrue();
    });

    it('creates a collection with its flashcards, or replaces the one with the given id', async () => {
        const inputs: CollectionInputs = { name: 'New', description: null, isPublic: false, type: 'definition', group: 'Group' };
        const flashcards = [createDefinitionFlashcard('1'), createDefinitionFlashcard('2')];
        await store('definition', []);

        service.createCollection(OWNER_ID, inputs, flashcards, 'c1');

        const collection = await collectionWhen(({ name }) => name === 'New');
        expect(collection as unknown).toEqual({
            name: 'New',
            ownerId: OWNER_ID,
            isPublic: false,
            type: 'definition',
            flashcards,
            markedFlashcards: []
        });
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

    describe('updating from a file', () => {
        const [first, second] = [createTranslationFlashcard('1', 'kot', 'cat'), createTranslationFlashcard('2', 'pies', 'dog')];
        const collection = { name: 'Deck', ownerId: OWNER_ID, flashcards: [first, second], markedFlashcards: ['2'] };
        const updates: FlashcardUpdate[] = [
            {
                flashcard: second,
                changes: [{ field: 'sentence', text: 'translationFlashcardSentence', before: 'sentence', after: 'To pies.' }]
            }
        ];
        const updated = { ...second, sentence: 'To pies.' };
        const added = { ...createTranslationFlashcard('3', 'koń', 'horse'), createdAt: new Date(1000) };

        it('changes and adds flashcards in one write and keeps everything else', async () => {
            const server = new FakeFirestoreServer(collection);
            await service.updateFlashcards('c1', updates, [added]);

            server.expectDocument({ ...collection, flashcards: [first, updated, added] });
            expect(server.writeCount).toBe(1);
        });

        it('keeps what another tab changed, also between reading and writing', async () => {
            const server = new FakeFirestoreServer(collection);
            const edited = { ...second, translation: 'hound', sentence: 'other' };
            const other = createTranslationFlashcard('4');
            server.afterRead = () => server.change({ ...collection, flashcards: [other, edited], markedFlashcards: [] });
            await service.updateFlashcards('c1', updates, []);

            server.expectDocument({
                ...collection,
                flashcards: [other, { ...edited, sentence: 'To pies.' }],
                markedFlashcards: []
            });
            expect(server.writeCount).toBe(1);
        });

        it('adds nothing twice when it is repeated', async () => {
            const server = new FakeFirestoreServer(collection);
            await service.updateFlashcards('c1', updates, [added]);
            await service.updateFlashcards('c1', updates, [added]);

            server.expectDocument({ ...collection, flashcards: [first, updated, added] });
        });

        it('waits for the connection', async () => {
            const server = new FakeFirestoreServer(collection);
            server.offlineRequests = 12;
            await service.updateFlashcards('c1', updates, []);

            server.expectDocument({ ...collection, flashcards: [first, updated] });
        });

        it('fails when the write is refused, and changes nothing', async () => {
            const server = new FakeFirestoreServer(collection);
            server.isWriteRefused = true;
            await expectAsync(service.updateFlashcards('c1', updates, [added])).toBeRejectedWith(
                jasmine.objectContaining({ code: 'permission-denied' })
            );

            server.expectDocument(collection);
        });

        it('waits for earlier changes to be saved', async () => {
            await store('translation', [first, second]);
            // Started before the server below makes timers shorter
            const pause = new Promise((resolve) => setTimeout(resolve, 200));
            const server = new FakeFirestoreServer(collection);
            service.updateFlashcards('c1', updates, []);
            await pause;

            expect(server.requestCount).toBe(0);
        });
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
