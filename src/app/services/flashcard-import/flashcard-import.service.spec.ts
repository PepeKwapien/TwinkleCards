import { CollectionDocument } from 'src/app/models/documents/collection.document';
import { IBaseFlashcard } from 'src/app/models/documents/flashcards/base-flashcard.interface';
import { IDefinitionFlashcard } from 'src/app/models/documents/flashcards/definition-flashcard.interface';
import { createDefinitionFlashcard, createTranslationFlashcard, OWNER_ID } from 'src/app/testing/firebase-fakes';
import { CollectionType } from 'src/app/types/collection-type.type';
import { FlashcardImportService } from './flashcard-import.service';

describe('FlashcardImportService', () => {
    let service: FlashcardImportService;

    beforeEach(() => (service = new FlashcardImportService()));

    function setCollection(type: CollectionType, flashcards: IBaseFlashcard[] = []) {
        const collection = new CollectionDocument('Deck', OWNER_ID, false, type, null);
        collection.flashcards = flashcards;
        service.setTarget(collection);
    }

    const choose = (content: BlobPart, name = 'cards.csv') => service.chooseFile(new File([content], name));

    async function save(): Promise<IBaseFlashcard[]> {
        let saved: IBaseFlashcard[] = [];
        await service.save(async (flashcards) => void (saved = flashcards));
        return saved;
    }

    const manyRows = (count: number, sentence: string) =>
        'word,translation,sentence,translated sentence\n' +
        Array.from({ length: count }, (_, i) => `słowo ${i},word ${i},${sentence},${sentence}`).join('\n');

    /** The numbers of rows to add, to update, unchanged and duplicate. */
    const counts = () => {
        const { newRows, updates, unchangedCount, duplicateCount } = service.preview!;
        return [newRows.length, updates.length, unchangedCount, duplicateCount];
    };

    it('skips rows that are already in the collection, for both types', async () => {
        setCollection('translation', [createTranslationFlashcard('1', 'zamek', 'castle')]);
        await choose('word,translation\nzamek,castle\nzamek,lock\nzamek,lock');
        expect(counts()).toEqual([1, 0, 1, 1]);

        setCollection('definition', [createDefinitionFlashcard('1', 'kot', 'zwierzę')]);
        await choose('term,definition\nkot,zwierzę');
        expect(counts()).toEqual([0, 0, 1, 0]);
        expect(service.isReady).toBeFalse();
        expect(service.isBlocked).toBeTrue();
    });

    it('checks the file again when the collection changes', async () => {
        setCollection('definition');
        await choose('term,definition\na,1\nb,2');
        expect(service.newCount).toBe(2);

        setCollection('definition', [createDefinitionFlashcard('1', 'b', '2')]);
        expect(counts()).toEqual([1, 0, 1, 0]);
        expect((await save()).map((flashcard) => (flashcard as IDefinitionFlashcard).term)).toEqual(['a']);
    });

    it('checks the file again when the type changes', async () => {
        service.setTarget({ type: 'definition' });
        await choose('word,translation\nkot,cat');
        expect(service.error?.reason).toBe('missingColumns');

        service.setTarget({ type: 'translation' });
        expect(service.error).toBeUndefined();
        expect(service.newCount).toBe(1);
    });

    it('keeps the problem with a file when the type changes', async () => {
        service.setTarget({ type: 'definition' });
        await choose(new Uint8Array(5 * 1024 * 1024 + 1));
        service.setTarget({ type: 'translation' });

        expect(service.error?.reason).toBe('fileTooLarge');
    });

    it('ignores a byte order mark', async () => {
        setCollection('definition');
        await choose('\uFEFFterm,definition\nżółw,亀');

        expect(service.newFlashcards[0]).toEqual(jasmine.objectContaining({ term: 'żółw', definition: '亀' }) as never);
    });

    for (const [description, content, reason] of [
        // "ż" in Windows-1250, the encoding of older Polish programs
        ['text in another encoding', new Uint8Array([...new TextEncoder().encode('term,definition\na,'), 0xbf]), 'notReadable'],
        ['UTF-16 text', new Uint8Array([0xff, 0xfe, 0x74, 0x00]), 'notReadable'],
        ['UTF-16 text without a byte order mark', new Uint8Array([0x74, 0x00, 0x65, 0x00]), 'notReadable'],
        ['a file over 5 MB', new Uint8Array(5 * 1024 * 1024 + 1), 'fileTooLarge'],
        ['an empty file', '', 'noRows']
    ] as const) {
        it(`refuses ${description}, then accepts a correct file`, async () => {
            setCollection('definition');
            await choose(content);
            expect(service.error?.reason).toBe(reason);
            expect(service.isBlocked).toBeTrue();
            expect(await save()).toEqual([]);

            await choose('term,definition\na,1');
            expect(service.error).toBeUndefined();
            expect((await save()).length).toBe(1);
        });
    }

    it('uses the last chosen file, also when an earlier one takes longer to read', async () => {
        setCollection('definition');
        const slowFile = new File(['term,definition\nslow,1'], 'slow.csv');
        let finishReading = (_: ArrayBuffer) => {};
        spyOn(slowFile, 'arrayBuffer').and.returnValue(new Promise((resolve) => (finishReading = resolve)));

        const slowChoice = service.chooseFile(slowFile);
        expect(service.isBlocked).toBeTrue();
        await choose('term,definition\nfast,1', 'fast.csv');
        finishReading(new TextEncoder().encode('term,definition\nslow,1').buffer as ArrayBuffer);
        await slowChoice;

        expect(service.fileName).toBe('fast.csv');
        expect((await save()).map((flashcard) => (flashcard as IDefinitionFlashcard).term)).toEqual(['fast']);
    });

    it('accepts 1,000 flashcards with long sentences and refuses more than fit in the collection', async () => {
        setCollection('translation');
        await choose(manyRows(1000, 'x'.repeat(100)));
        expect(service.isReady).toBeTrue();

        await choose(manyRows(3000, 'x'.repeat(100)));
        expect(service.error?.reason).toBe('collectionTooLarge');
        expect(service.isReady).toBeFalse();
    });

    it('counts the flashcards already in the collection towards its size', async () => {
        const large = { ...createTranslationFlashcard('1'), sentence: 'ż'.repeat(449_000) };
        setCollection('translation', [large]);
        await choose('word,translation\nkot,cat');
        expect(service.error).toBeUndefined();

        await choose(manyRows(10, 'x'.repeat(100)));
        expect(service.error?.reason).toBe('collectionTooLarge');
    });

    it('counts updates towards the size of the collection', async () => {
        const flashcards = (count: number) =>
            Array.from({ length: count }, (_, i) => ({
                ...createTranslationFlashcard(`${i}`, `słowo ${i}`, `word ${i}`),
                sentence: '',
                translatedSentence: ''
            }));

        setCollection('translation', flashcards(1000));
        await choose(manyRows(1000, 'x'.repeat(100)));
        expect(counts()).toEqual([0, 1000, 0, 0]);
        expect(service.isReady).toBeTrue();

        setCollection('translation', flashcards(3000));
        await choose(manyRows(3000, 'x'.repeat(100)));
        expect(service.error?.reason).toBe('changesTooLarge');
        expect(service.isReady).toBeFalse();
        expect(await save()).toEqual([]);
    });

    it('uses ids only when the collection exists', async () => {
        const text = 'id,term,definition\n1,b,2';
        setCollection('definition', [createDefinitionFlashcard('1', 'a', '1')]);
        await choose(text);
        expect(service.canUpdate).toBeTrue();
        expect(service.updates.map(({ flashcard }) => flashcard.id)).toEqual(['1']);
        expect(service.preview!.ignoredColumns).toEqual([]);

        service = new FlashcardImportService();
        service.setTarget({ type: 'definition' });
        await choose(text);
        expect(service.canUpdate).toBeFalse();
        expect(service.newCount).toBe(1);
        expect(service.preview!.ignoredColumns).toEqual(['id']);
    });

    it('keeps the preview while saving, then compares again after a failure', async () => {
        spyOn(console, 'error');
        setCollection('definition', [createDefinitionFlashcard('1', 'a', '1')]);
        await choose('id,term,definition\n1,b,1\n,c,1');
        expect(counts()).toEqual([1, 1, 0, 0]);

        await service.save(async () => {
            setCollection('definition', [createDefinitionFlashcard('1', 'b', '1')]);
            expect(counts()).toEqual([1, 1, 0, 0]);
            throw new Error('refused');
        });
        expect(counts()).toEqual([1, 0, 1, 0]);
    });

    it('dates the flashcards after the existing ones and in the order of the file', async () => {
        const inAnHour = Date.now() + 3_600_000;
        const times = (flashcards: IBaseFlashcard[]) => flashcards.map(({ createdAt }) => (createdAt as Date).getTime());

        setCollection('definition', [{ ...createDefinitionFlashcard('1'), createdAt: new Date(inAnHour) }]);
        await choose('term,definition\nc,1\na,2\nb,3');
        expect(times(await save())).toEqual([inAnHour + 1, inAnHour + 2, inAnHour + 3]);

        setCollection('definition');
        await choose('term,definition\nc,1\na,2\nb,3');
        const [first, second, third] = times(await save());
        expect([second - first, third - second]).toEqual([1, 1]);
        expect(third).toBeLessThanOrEqual(Date.now());
    });

    it('saves identical flashcards again after a failure', async () => {
        spyOn(console, 'error');
        setCollection('definition');
        await choose('term,definition\na,1\nb,2');
        const attempts: IBaseFlashcard[][] = [];

        await service.save(async (flashcards) => {
            attempts.push(flashcards);
            // The listener shows the new flashcards before the server refuses them
            setCollection('definition', flashcards);
            throw new Error('refused');
        });
        expect(service.isSaveFailed).toBeTrue();
        expect(service.isSaving).toBeFalse();
        expect(service.newCount).toBe(2);

        await service.save(async (flashcards) => void attempts.push(flashcards));
        expect(service.isSaveFailed).toBeFalse();
        expect(attempts[1]).toEqual(attempts[0]);
    });

    it('does not start a second save before the first one ends', async () => {
        setCollection('definition');
        await choose('term,definition\na,1');
        let finish = () => {};
        const write = jasmine.createSpy().and.returnValue(new Promise<void>((resolve) => (finish = resolve)));

        const firstSave = service.save(write);
        await service.save(write);
        expect(service.isSaving).toBeTrue();
        finish();
        await firstSave;

        expect(write).toHaveBeenCalledTimes(1);
        expect(service.isSaving).toBeFalse();
    });

    it('saves without flashcards when no file is chosen or it was removed', async () => {
        service.setTarget({ type: 'definition' });
        const write = jasmine.createSpy().and.resolveTo();
        await service.save(write);
        await choose('wrong file');
        service.removeFile();
        await service.save(write);

        expect(write.calls.allArgs()).toEqual([[[]], [[]]]);
    });

    it('passes on an error that has nothing to do with a file', async () => {
        await expectAsync(service.save(() => Promise.reject(new Error('refused')))).toBeRejectedWithError('refused');
        expect(service.isSaveFailed).toBeFalse();
        expect(service.isSaving).toBeFalse();
    });
});
