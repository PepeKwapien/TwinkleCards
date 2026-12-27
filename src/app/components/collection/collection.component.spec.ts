import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';
import { CollectionDocument } from 'src/app/models/documents/collection.document';
import { IBaseFlashcard } from 'src/app/models/documents/flashcards/base-flashcard.interface';
import { UserDocument } from 'src/app/models/documents/user.document';
import { CollectionModule } from 'src/app/modules/collection/collection.module';
import {
    createDefinitionFlashcard,
    createFirebaseFakes,
    createTranslationFlashcard,
    OWNER_ID
} from 'src/app/testing/firebase-fakes';
import { LanguageService } from 'src/app/services/language/language.service';
import { ModalService } from 'src/app/services/modal/modal.service';
import { CollectionType } from 'src/app/types/collection-type.type';
import { CollectionComponent } from './collection.component';

describe('CollectionComponent', () => {
    let fixture: ComponentFixture<CollectionComponent>;

    async function render(type: CollectionType, flashcards: IBaseFlashcard[], marked: string[] = [], userId: string | null = OWNER_ID) {
        const fakes = createFirebaseFakes(userId);
        TestBed.configureTestingModule({
            imports: [CollectionModule, NoopAnimationsModule, RouterTestingModule],
            providers: fakes.providers
        });
        fixture = TestBed.createComponent(CollectionComponent);
        fixture.componentInstance.collectionId = 'c1';
        fixture.detectChanges();

        const collection = new CollectionDocument('Deck', OWNER_ID, false, type, null);
        collection.flashcards = flashcards;
        collection.markedFlashcards = marked;
        fakes.collection$.next(collection);
        await fixture.whenStable();
        fixture.detectChanges();
        return fakes;
    }

    const visibleIds = () => fixture.componentInstance.flashcardsWithFlipState.map(({ flashcard }) => flashcard.id);
    const cards = () => [createDefinitionFlashcard('1', 'Cat', 'an animal'), createDefinitionFlashcard('2', 'Rose', 'a flower')];

    it('shows the collection, its author and its flashcards', async () => {
        const fakes = await render('definition', cards());

        expect(fakes.collectionRepository.setupCollectionChangesListener).toHaveBeenCalledOnceWith('c1');
        expect(fixture.nativeElement.textContent).toContain('Deck');
        expect(fixture.nativeElement.textContent).toContain('Owner Name');
        expect(fixture.nativeElement.querySelectorAll('app-flashcard-preview').length).toBe(2);
    });

    it('filters definition flashcards by both sides, ignoring case', async () => {
        await render('definition', cards());

        fixture.componentInstance.filter('CAT');
        expect(visibleIds()).toEqual(['1']);
        fixture.componentInstance.filter('flower');
        expect(visibleIds()).toEqual(['2']);
        fixture.componentInstance.filter('');
        expect(visibleIds()).toEqual(['1', '2']);
    });

    it('filters translation flashcards by example sentence', async () => {
        const other = { ...createTranslationFlashcard('2'), sentence: 'neko desu' };
        await render('translation', [createTranslationFlashcard('1'), other]);

        fixture.componentInstance.filter('neko');
        expect(visibleIds()).toEqual(['2']);
    });

    it('hides marked flashcards from the owner until asked to show them', async () => {
        await render('definition', cards(), ['1']);

        expect(visibleIds()).toEqual(['2']);
        fixture.componentInstance.showMarked = true;
        expect(visibleIds()).toEqual(['1', '2']);
    });

    it('counts only marked flashcards that still exist', async () => {
        await render('definition', cards(), ['1', 'deleted']);

        expect(fixture.componentInstance.markedCount).toBe(1);
    });

    it('takes the name and color of its group, for the owner only', async () => {
        const user = new UserDocument('Owner', null, null, new Date(), new Date());
        user.collectionGroups.push({ name: 'Animals', color: 'green', collections: [{ id: 'c1', name: 'Deck' }] });

        const fakes = await render('definition', cards());
        fakes.user$.next(user);
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('main.green .divider-tab').textContent).toContain('Animals');

        TestBed.resetTestingModule();
        (await render('definition', cards(), [], null)).user$.next(user);
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('.divider-tab')).toBeNull();
    });

    describe('importing', () => {
        const importButton = () => {
            const text = TestBed.inject(LanguageService).languageResouce.importCsvButton;
            const buttons = Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('button'));
            return buttons.find((button) => button.textContent!.includes(text));
        };

        for (const type of ['definition', 'translation'] as const) {
            it(`opens the window for an empty ${type} collection`, async () => {
                await render(type, []);
                const open = spyOn(TestBed.inject(ModalService), 'open');
                importButton()!.click();

                const view = open.calls.mostRecent().args[0].createEmbeddedView({});
                view.detectChanges();
                const element: HTMLElement = view.rootNodes.find((node) => node.matches?.('app-flashcard-import-form'));
                expect(element.querySelector<HTMLInputElement>('input[type=file]')!.disabled).toBeFalse();
                view.destroy();
            });
        }

        it('is offered only to the owner', async () => {
            await render('definition', cards(), [], null);
            expect(importButton()).toBeUndefined();

            TestBed.resetTestingModule();
            await render('definition', cards(), [], 'someone else');
            expect(importButton()).toBeUndefined();
        });
    });

    it('shows visitors every flashcard and no owner controls', async () => {
        await render('definition', cards(), ['1'], null);

        expect(visibleIds()).toEqual(['1', '2']);
        expect(fixture.nativeElement.querySelector('.collection-body-marked-controls')).toBeNull();
    });
});
