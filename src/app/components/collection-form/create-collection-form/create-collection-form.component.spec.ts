import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';
import { ILanguareResource } from 'src/app/language/language-resource.interface';
import { HomeModule } from 'src/app/modules/home/home.module';
import { CollectionFormService } from 'src/app/services/collection-form/collection-form.service';
import { LanguageService } from 'src/app/services/language/language.service';
import { ModalService } from 'src/app/services/modal/modal.service';
import { chooseFile } from 'src/app/testing/choose-file';
import { createFirebaseFakes, OWNER_ID } from 'src/app/testing/firebase-fakes';
import { CollectionType } from 'src/app/types/collection-type.type';
import { CreateCollectionFormComponent } from './create-collection-form.component';

describe('CreateCollectionFormComponent', () => {
    let fixture: ComponentFixture<CreateCollectionFormComponent>;
    let fakes: ReturnType<typeof createFirebaseFakes>;
    let texts: ILanguareResource;
    let close: jasmine.Spy;

    beforeEach(async () => {
        fakes = createFirebaseFakes();
        TestBed.configureTestingModule({
            imports: [HomeModule, NoopAnimationsModule, RouterTestingModule],
            providers: [...fakes.providers]
        });
        texts = TestBed.inject(LanguageService).languageResouce;
        close = spyOn(TestBed.inject(ModalService), 'close');
        fixture = TestBed.createComponent(CreateCollectionFormComponent);
        fixture.detectChanges();
        await fixture.whenStable();
    });

    const page = () => (fixture.nativeElement as HTMLElement).textContent!;
    const createButton = () => fixture.nativeElement.querySelector('button[type=submit]') as HTMLButtonElement;
    const fileInput = () => fixture.nativeElement.querySelector('input[type=file]') as HTMLInputElement;

    function fill(type: CollectionType) {
        const inputs = { name: 'Deck', description: null, isPublic: false, type, group: 'Group' };
        TestBed.inject(CollectionFormService).patchFormGroupValue(inputs);
        fixture.detectChanges();
        return inputs;
    }

    async function create() {
        createButton().click();
        await fixture.whenStable();
        fixture.detectChanges();
    }

    it('accepts a file only after the type is chosen', () => {
        expect(fileInput().disabled).toBeTrue();
        expect(page()).toContain(texts.chooseCollectionTypeFirst);

        fill('definition');
        expect(fileInput().disabled).toBeFalse();
        expect(page()).not.toContain(texts.chooseCollectionTypeFirst);
    });

    for (const [type, text, card] of [
        ['definition', 'term,definition\nkot,zwierzę', { term: 'kot', definition: 'zwierzę' }],
        ['translation', 'word,translation\nkot,cat', { word: 'kot', sentence: '', translation: 'cat', translatedSentence: '' }]
    ] as const) {
        it(`creates a ${type} collection with the flashcards from a file`, async () => {
            const inputs = fill(type);
            await chooseFile(fixture, text);
            expect(page()).toContain(texts.getFlashcardsToAdd(1));
            expect(fakes.collectionRepository.createCollection).not.toHaveBeenCalled();
            await create();

            expect(fakes.collectionRepository.createCollection).toHaveBeenCalledOnceWith(
                OWNER_ID,
                inputs,
                [jasmine.objectContaining<object>(card) as never],
                undefined
            );
            expect(fakes.userRepository.createCollectionReference).toHaveBeenCalledOnceWith(OWNER_ID, 'Group', 'new-id', 'Deck');
            expect(close).toHaveBeenCalledTimes(1);
        });
    }

    it('creates copies of exported flashcards, with ids of their own', async () => {
        fill('definition');
        await chooseFile(fixture, 'id,term,definition\n1,kot,zwierzę\n2,róża,kwiat');
        expect(page()).toContain(texts.getFlashcardsToAdd(2));
        expect(page()).toContain(texts.getIgnoredColumns('id'));
        expect(page()).not.toContain(texts.updateFlashcardsHint);
        await create();

        const ids = fakes.collectionRepository.createCollection.calls.mostRecent().args[2]!.map(({ id }) => id);
        expect(new Set([...ids, '1', '2']).size).toBe(4);
    });

    it('copies exported flashcards with the same front and back once and counts the others as duplicates', async () => {
        fill('translation');
        await chooseFile(fixture, 'id,word,sentence,translation\n1,kot,To kot.,cat\n2,kot,,cat\n3,pies,,dog');
        expect(page()).toContain(texts.getFlashcardsToAdd(2));
        expect(page()).toContain(texts.getDuplicatesSkipped(1));
        await create();

        const flashcards = fakes.collectionRepository.createCollection.calls.mostRecent().args[2]!;
        expect(flashcards.map(({ id, createdAt, ...fields }) => fields as unknown)).toEqual([
            { word: 'kot', sentence: 'To kot.', translation: 'cat', translatedSentence: '' },
            { word: 'pies', sentence: '', translation: 'dog', translatedSentence: '' }
        ]);
    });

    it('creates an empty collection without a file', async () => {
        const inputs = fill('definition');
        await create();

        expect(fakes.collectionRepository.createCollection).toHaveBeenCalledOnceWith(OWNER_ID, inputs, [], undefined);
        expect(close).toHaveBeenCalledTimes(1);
    });

    it('does not create a collection with a file that cannot be used, until it is removed', async () => {
        const inputs = fill('definition');
        await chooseFile(fixture, 'word,translation\nkot,cat');
        expect(createButton().disabled).toBeTrue();
        fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
        expect(fakes.collectionRepository.createCollection).not.toHaveBeenCalled();

        fixture.nativeElement.querySelector('.button-link').click();
        fixture.detectChanges();
        expect(createButton().disabled).toBeFalse();
        await create();
        expect(fakes.collectionRepository.createCollection).toHaveBeenCalledOnceWith(OWNER_ID, inputs, [], undefined);
    });

    it('checks the file again when another type is chosen', async () => {
        fill('definition');
        await chooseFile(fixture, 'word,translation\nkot,cat');
        fixture.nativeElement.querySelector('input[value=translation]').click();
        fixture.detectChanges();

        expect(page()).toContain(texts.getFlashcardsToAdd(1));
        expect(createButton().disabled).toBeFalse();
    });

    it('counts the name and description towards the size of the collection', async () => {
        const inputs = fill('definition');
        await chooseFile(fixture, `term,definition\nkot,${'x'.repeat(890_000)}`);
        expect(createButton().disabled).toBeFalse();

        TestBed.inject(CollectionFormService).patchFormGroupValue({ ...inputs, description: 'x'.repeat(10_000) });
        fixture.detectChanges();
        expect(page()).toContain(texts.collectionTooLarge);
        expect(createButton().disabled).toBeTrue();
    });

    it('creates one collection on a double click', async () => {
        fill('definition');
        await chooseFile(fixture, 'term,definition\nkot,zwierzę');
        createButton().click();
        createButton().click();
        fixture.detectChanges();
        expect(createButton().disabled).toBeTrue();
        expect(createButton().textContent).toContain(texts.saving);

        await fixture.whenStable();
        expect(fakes.collectionRepository.createCollection).toHaveBeenCalledTimes(1);
    });

    it('keeps the file after a failure and tries again with the same collection', async () => {
        spyOn(console, 'error');
        fakes.userRepository.createCollectionReference.and.returnValues(Promise.reject(new Error('refused')), Promise.resolve());
        fill('definition');
        await chooseFile(fixture, 'term,definition\nkot,zwierzę');
        await create();
        expect(page()).toContain(texts.flashcardsNotSaved);
        expect(page()).toContain(texts.getFlashcardsToAdd(1));
        expect(close).not.toHaveBeenCalled();

        await create();
        const [first, second] = fakes.collectionRepository.createCollection.calls.allArgs();
        expect(second).toEqual([first[0], first[1], first[2], 'new-id']);
        expect(close).toHaveBeenCalledTimes(1);
    });
});
