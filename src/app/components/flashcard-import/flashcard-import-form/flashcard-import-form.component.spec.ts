import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';
import { ILanguareResource } from 'src/app/language/language-resource.interface';
import { CollectionDocument } from 'src/app/models/documents/collection.document';
import { IBaseFlashcard } from 'src/app/models/documents/flashcards/base-flashcard.interface';
import { CollectionModule } from 'src/app/modules/collection/collection.module';
import { LanguageService } from 'src/app/services/language/language.service';
import { ModalService } from 'src/app/services/modal/modal.service';
import { chooseFile } from 'src/app/testing/choose-file';
import { createDefinitionFlashcard, createFirebaseFakes, createTranslationFlashcard, OWNER_ID } from 'src/app/testing/firebase-fakes';
import { CollectionType } from 'src/app/types/collection-type.type';
import { FlashcardImportFormComponent } from './flashcard-import-form.component';

describe('FlashcardImportFormComponent', () => {
    let fixture: ComponentFixture<FlashcardImportFormComponent>;
    let texts: ILanguareResource;
    let close: jasmine.Spy;

    function render(type: CollectionType, flashcards: IBaseFlashcard[] = [], language = 'en') {
        spyOnProperty(window.navigator, 'language').and.returnValue(language);
        const fakes = createFirebaseFakes();
        TestBed.configureTestingModule({
            imports: [CollectionModule, NoopAnimationsModule, RouterTestingModule],
            providers: fakes.providers
        });
        texts = TestBed.inject(LanguageService).languageResouce;
        close = spyOn(TestBed.inject(ModalService), 'close');
        fixture = TestBed.createComponent(FlashcardImportFormComponent);
        const collection = new CollectionDocument('Deck', OWNER_ID, false, type, null);
        collection.flashcards = flashcards;
        fixture.componentRef.setInput('collectionId', 'c1');
        fixture.componentRef.setInput('collection', collection);
        fixture.detectChanges();
        return fakes.collectionRepository;
    }

    const page = () => (fixture.nativeElement as HTMLElement).textContent!;
    const button = () => fixture.nativeElement.querySelector('button.button') as HTMLButtonElement;
    const listed = (selector: string) =>
        Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll(selector)).map((item) =>
            item.textContent!.replace(/\s+/g, ' ').trim()
        );

    for (const [type, text, expectedCards, savedCards] of [
        [
            'translation',
            'word,sentence,translation\nkot,To kot.,cat\npies,,dog',
            ['kot To kot. cat', 'pies dog'],
            [
                { word: 'kot', sentence: 'To kot.', translation: 'cat', translatedSentence: '' },
                { word: 'pies', sentence: '', translation: 'dog', translatedSentence: '' }
            ]
        ],
        [
            'definition',
            'term,definition\nkot,zwierzę\nróża,kwiat',
            ['kot zwierzę', 'róża kwiat'],
            [
                { term: 'kot', definition: 'zwierzę' },
                { term: 'róża', definition: 'kwiat' }
            ]
        ]
    ] as const) {
        it(`previews ${type} flashcards, then saves them together and closes`, async () => {
            const repository = render(type);
            expect(button().disabled).toBeTrue();

            await chooseFile(fixture, text);
            expect(page()).toContain(texts.getFlashcardsToAdd(2));
            expect(listed('.import-flashcard')).toEqual([...expectedCards]);
            expect(repository.createFlashcards).not.toHaveBeenCalled();

            button().click();
            await fixture.whenStable();
            expect(repository.createFlashcards).toHaveBeenCalledTimes(1);
            const [collectionId, flashcards] = repository.createFlashcards.calls.mostRecent().args;
            expect(collectionId).toBe('c1');
            expect(flashcards.map(({ id, createdAt, ...fields }) => fields as unknown)).toEqual([...savedCards]);
            expect(close).toHaveBeenCalledTimes(1);
        });
    }

    it('shows what is skipped and why', async () => {
        render('translation', [createTranslationFlashcard('1', 'zamek', 'castle')]);
        await chooseFile(fixture, 'word,notes,translation\nzamek,,castle\n,,cat\nkot,,\na,,b,c\npies,,dog');

        expect(page()).toContain(texts.getFlashcardsToAdd(1));
        expect(page()).toContain(texts.getUnchangedFlashcards(1));
        expect(page()).toContain(texts.getRowsWithErrorsSkipped(3));
        expect(page()).toContain(texts.getIgnoredColumns('notes'));
        expect(listed('.import-row-errors li')).toEqual([
            texts.getMissingValueError(3, 'word'),
            texts.getMissingValueError(4, 'translation'),
            texts.getTooManyValuesError(5)
        ]);
    });

    it('does not save when there is nothing new', async () => {
        render('definition', [createDefinitionFlashcard('1', 'kot', 'zwierzę')]);
        await chooseFile(fixture, 'term,definition\nkot,zwierzę');

        expect(page()).toContain(texts.nothingToImport);
        expect(page()).toContain(texts.getUnchangedFlashcards(1));
        expect(button().disabled).toBeTrue();
    });

    it('lists at most 50 flashcards and 50 errors, but counts them all', async () => {
        render('definition');
        const rows = Array.from({ length: 60 }, (_, i) => `term ${i},definition`);
        const wrongRows = Array.from({ length: 53 }, () => 'term,');
        await chooseFile(fixture, ['term,definition', ...rows, ...wrongRows].join('\n'));

        expect(page()).toContain(texts.getFlashcardsToAdd(60));
        expect(listed('.import-flashcard').length).toBe(50);
        expect(listed('.import-flashcards li')[50]).toBe(texts.getAndMore(10));
        expect(page()).toContain(texts.getRowsWithErrorsSkipped(53));
        expect(listed('.import-row-errors li').length).toBe(51);
        expect(listed('.import-row-errors li')[50]).toBe(texts.getAndMore(3));
    });

    for (const [language, content, message] of [
        ['en', 'term,definition\na,b', 'Missing columns: Word, Translation. Check the first row of the file.'],
        ['pl', 'term,definition\na,b', 'Brakujące kolumny: Słowo, Tłumaczenie. Sprawdź pierwszy wiersz pliku.'],
        ['en', 'word,translation,word\na,b,c', 'This column appears more than once: word'],
        ['pl', 'word,translation', 'W tym pliku nie ma fiszek'],
        ['en', 'word,translation\n"a,b', 'The quotation mark opened in row 2 is never closed'],
        ['pl', new Uint8Array([0xff]), 'Nie udało się odczytać tego pliku. Zapisz go jako CSV z kodowaniem UTF-8 i spróbuj ponownie.'],
        ['en', new Uint8Array(5 * 1024 * 1024 + 1), 'This file is too large. The limit is 5 MB.'],
        [
            'en',
            `word,translation\na,${'b'.repeat(900_000)}`,
            'These flashcards will not fit in one collection. Split the file between several collections.'
        ]
    ] as const) {
        it(`explains in ${language}: ${message}`, async () => {
            render('translation', [], language);
            await chooseFile(fixture, content);

            expect(page()).toContain(message);
            expect(listed('.import-flashcard')).toEqual([]);
            expect(button().disabled).toBeTrue();

            await chooseFile(fixture, 'word,translation\nkot,cat');
            expect(page()).not.toContain(message);
            expect(button().disabled).toBeFalse();
        });
    }

    /** Every update as its title, then the name, old text and new text of each changed field. */
    const listedUpdates = () =>
        Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('.import-update')).map((update) =>
            Array.from(update.querySelectorAll('strong, p, dt, dd')).map((part) => part.textContent!.trim())
        );
    const catAndDog = () => [
        { ...createTranslationFlashcard('a', 'kot', 'cat'), sentence: '' },
        createTranslationFlashcard('b', 'pies', 'dog')
    ];

    it('previews updates and new flashcards, then saves them together and closes', async () => {
        const repository = render('translation', catAndDog());
        await chooseFile(fixture, 'id,word,sentence,translation\na,kotek,To kotek.,cat\nb,pies,,dog\n,koń,,horse\na,x,,y');

        expect(listed('.import-result p')).toEqual([
            texts.getFlashcardsToAdd(1),
            texts.getFlashcardsToUpdate(1),
            texts.getUnchangedFlashcards(1),
            texts.getRowsWithErrorsSkipped(1)
        ]);
        expect(listed('.import-row-errors li')).toEqual([texts.getRepeatedIdError(5, 2)]);
        expect(listed('.import-flashcard')).toEqual(['koń horse']);
        expect(listedUpdates()).toEqual([
            [
                'kot',
                ...[texts.translationFlashcardWord, 'Before', 'kot', 'After', 'kotek'],
                ...[texts.translationFlashcardSentence, 'Before', 'empty', 'After', 'To kotek.']
            ]
        ]);
        expect(repository.updateFlashcards).not.toHaveBeenCalled();

        button().click();
        await fixture.whenStable();
        expect(repository.createFlashcards).not.toHaveBeenCalled();
        const [collectionId, updates, flashcards] = repository.updateFlashcards.calls.mostRecent().args;
        expect(repository.updateFlashcards).toHaveBeenCalledTimes(1);
        expect(collectionId).toBe('c1');
        expect(updates.map(({ flashcard, changes }) => [flashcard.id, ...changes.map(({ after }) => after)])).toEqual([
            ['a', 'kotek', 'To kotek.']
        ]);
        expect(flashcards).toEqual([jasmine.objectContaining<object>({ word: 'koń', translation: 'horse' }) as never]);
        expect(close).toHaveBeenCalledTimes(1);
    });

    it('updates a definition by its id', async () => {
        const repository = render('definition', [createDefinitionFlashcard('a', 'kot', 'zwierze')], 'pl');
        await chooseFile(fixture, 'id;termin;definicja\na;kot;zwierzę');
        expect(listed('.import-result p')).toEqual(['Do zaktualizowania: 1']);
        expect(listedUpdates()).toEqual([['kot', 'Definicja', 'Było', 'zwierze', 'Będzie', 'zwierzę']]);

        button().click();
        await fixture.whenStable();
        const [, updates, flashcards] = repository.updateFlashcards.calls.mostRecent().args;
        expect(updates[0].changes).toEqual([
            { field: 'definition', text: 'definitionFlashcardDefinition', before: 'zwierze', after: 'zwierzę' }
        ]);
        expect(flashcards).toEqual([]);
    });

    it('keeps the preview of updates after a failed save and can try again', async () => {
        spyOn(console, 'error');
        const repository = render('translation', catAndDog());
        repository.updateFlashcards.and.returnValues(Promise.reject(new Error('refused')), Promise.resolve());
        await chooseFile(fixture, 'word,sentence,translation\nkot,To kot.,cat\nkoń,,horse');

        button().click();
        await fixture.whenStable();
        fixture.detectChanges();
        expect(page()).toContain(texts.flashcardsNotSaved);
        expect(listed('.import-update').length).toBe(1);
        expect(close).not.toHaveBeenCalled();

        button().click();
        await fixture.whenStable();
        const [first, second] = repository.updateFlashcards.calls.allArgs();
        expect(second).toEqual(first);
        expect(close).toHaveBeenCalledTimes(1);
    });

    it('counts only repeated new rows as duplicates', async () => {
        render('translation', catAndDog());
        await chooseFile(fixture, 'word,translation,sentence\nkot,cat,\nkoń,horse,\nkoń,horse,To koń.\npies,dog,\npies,dog,');

        expect(listed('.import-result p')).toEqual([
            texts.getFlashcardsToAdd(1),
            texts.getUnchangedFlashcards(2),
            texts.getDuplicatesSkipped(2)
        ]);
    });

    it('saves updates once on a double click and is disabled meanwhile', async () => {
        const repository = render('translation', catAndDog());
        let finish = () => {};
        repository.updateFlashcards.and.returnValue(new Promise((resolve) => (finish = resolve)));
        await chooseFile(fixture, 'id,word,sentence,translation\na,kot,To kot.,cat');

        button().click();
        button().click();
        fixture.detectChanges();
        expect(button().disabled).toBeTrue();
        expect(button().textContent).toContain(texts.saving);
        expect(listed('.import-update').length).toBe(1);

        finish();
        await fixture.whenStable();
        expect(repository.updateFlashcards).toHaveBeenCalledTimes(1);
        expect(close).toHaveBeenCalledTimes(1);
    });

    it('works the preview out again when the collection changes', async () => {
        render('translation', catAndDog());
        await chooseFile(fixture, 'id,word,sentence,translation\na,kot,To kot.,cat');
        expect(listed('.import-update').length).toBe(1);

        const collection = new CollectionDocument('Deck', OWNER_ID, false, 'translation', null);
        collection.flashcards = [{ ...createTranslationFlashcard('a', 'kot', 'cat'), sentence: 'To kot.' } as IBaseFlashcard];
        fixture.componentRef.setInput('collection', collection);
        fixture.detectChanges();
        expect(listed('.import-update')).toEqual([]);
        expect(page()).toContain(texts.nothingToImport);
        expect(button().disabled).toBeTrue();
    });

    it('lists at most 50 updates, but counts them all', async () => {
        const flashcards = Array.from({ length: 60 }, (_, i) => createDefinitionFlashcard(`${i}`, `term ${i}`));
        render('definition', flashcards);
        await chooseFile(fixture, ['id,term,definition', ...flashcards.map(({ id, term }) => `${id},${term},new`)].join('\n'));

        expect(page()).toContain(texts.getFlashcardsToUpdate(60));
        expect(listed('.import-update').length).toBe(50);
        expect(listed('.import-updates li')[50]).toBe(texts.getAndMore(10));
    });

    for (const [language, hint, message] of [
        [
            'en',
            'To change existing flashcards, export the collection, edit the file and import it here. Keep the id column. Empty cells and missing rows change nothing.',
            'The collection would be too large with these changes. Import fewer changes at once or shorten the texts.'
        ],
        [
            'pl',
            'Aby zmienić istniejące fiszki, wyeksportuj kolekcję, edytuj plik i zaimportuj go tutaj. Zachowaj kolumnę id. Puste komórki i brakujące wiersze niczego nie zmieniają.',
            'Z tymi zmianami kolekcja byłaby za duża. Zaimportuj mniej zmian naraz lub skróć teksty.'
        ]
    ]) {
        it(`explains updating and its limit in ${language}`, async () => {
            render('definition', [createDefinitionFlashcard('a')], language);
            expect(page()).toContain(hint);

            await chooseFile(fixture, `id,term,definition\na,term,${'x'.repeat(900_000)}`);
            expect(page()).toContain(message);
            expect(button().disabled).toBeTrue();
        });
    }

    it('shows HTML from a file as text', async () => {
        render('definition');
        await chooseFile(fixture, 'term,definition\n<b>kot</b>,<img src=x>');

        expect(listed('.import-flashcard')).toEqual(['<b>kot</b> <img src=x>']);
    });

    it('saves once on a double click and is disabled meanwhile', async () => {
        const repository = render('definition');
        let finish = () => {};
        repository.createFlashcards.and.returnValue(new Promise((resolve) => (finish = resolve)));
        await chooseFile(fixture, 'term,definition\na,1');

        button().click();
        button().click();
        fixture.detectChanges();
        expect(button().disabled).toBeTrue();
        expect(button().textContent).toContain(texts.saving);

        finish();
        await fixture.whenStable();
        expect(repository.createFlashcards).toHaveBeenCalledTimes(1);
    });

    it('keeps the preview after a failed save and can try again', async () => {
        spyOn(console, 'error');
        const repository = render('definition');
        repository.createFlashcards.and.returnValues(Promise.reject(new Error('refused')), Promise.resolve());
        await chooseFile(fixture, 'term,definition\na,1');

        button().click();
        await fixture.whenStable();
        fixture.detectChanges();
        expect(page()).toContain(texts.flashcardsNotSaved);
        expect(listed('.import-flashcard')).toEqual(['a 1']);
        expect(close).not.toHaveBeenCalled();

        button().click();
        await fixture.whenStable();
        const [first, second] = repository.createFlashcards.calls.allArgs();
        expect(second).toEqual(first);
        expect(close).toHaveBeenCalledTimes(1);
    });

    it('does not close another window that was opened while saving', async () => {
        const repository = render('definition');
        let finish = () => {};
        repository.createFlashcards.and.returnValue(new Promise((resolve) => (finish = resolve)));
        await chooseFile(fixture, 'term,definition\na,1');
        button().click();

        fixture.destroy();
        finish();
        await fixture.whenStable();
        expect(close).not.toHaveBeenCalled();
    });

    it('removes the chosen file', async () => {
        render('definition');
        await chooseFile(fixture, 'term,definition\na,1', 'my cards.csv');
        expect(page()).toContain('my cards.csv');

        fixture.nativeElement.querySelector('.button-link').click();
        fixture.detectChanges();
        expect(page()).not.toContain('my cards.csv');
        expect(listed('.import-flashcard')).toEqual([]);
        expect(button().disabled).toBeTrue();
    });
});
