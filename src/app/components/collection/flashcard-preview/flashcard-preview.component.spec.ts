import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';
import { CollectionModule } from 'src/app/modules/collection/collection.module';
import { ModalService } from 'src/app/services/modal/modal.service';
import { createDefinitionFlashcard, createFirebaseFakes } from 'src/app/testing/firebase-fakes';
import { FlashcardPreviewComponent } from './flashcard-preview.component';

describe('FlashcardPreviewComponent', () => {
    function render(isUserOwner: boolean) {
        const fakes = createFirebaseFakes();
        TestBed.configureTestingModule({
            imports: [CollectionModule, NoopAnimationsModule, RouterTestingModule],
            providers: fakes.providers
        });
        const flashcard = createDefinitionFlashcard('1', 'Cat');
        const fixture = TestBed.createComponent(FlashcardPreviewComponent);
        fixture.componentInstance.flashcardWithFlipState = { flashcard, flipped: false };
        fixture.componentInstance.collectionId = 'c1';
        fixture.componentInstance.isUserOwner = isUserOwner;
        fixture.detectChanges();
        return { fakes, fixture, flashcard };
    }

    it('gives edit and delete buttons only to the owner', () => {
        const selector = '.icon-delete, .icon-edit';
        expect(render(true).fixture.nativeElement.querySelector(selector)).not.toBeNull();
        TestBed.resetTestingModule();
        expect(render(false).fixture.nativeElement.querySelector(selector)).toBeNull();
    });

    it('flips when the card is clicked, but not when one of its buttons is', () => {
        const { fixture } = render(true);
        const element: HTMLElement = fixture.nativeElement;

        element.querySelector<HTMLElement>('.star-button')!.click();
        expect(fixture.componentInstance.flipped).toBeFalse();
        element.querySelector<HTMLElement>('.flashcard-content')!.click();
        expect(fixture.componentInstance.flipped).toBeTrue();
        element.querySelector<HTMLElement>('.flip-card-trigger')!.click();
        expect(fixture.componentInstance.flipped).toBeFalse();
    });

    it('deletes the flashcard only after confirmation', async () => {
        const { fakes, fixture, flashcard } = render(true);
        const confirmation = spyOn(TestBed.inject(ModalService), 'getConfirmation').and.resolveTo(false);

        await fixture.componentInstance.deleteFlashcard();
        expect(fakes.collectionRepository.deleteFlashcard).not.toHaveBeenCalled();

        confirmation.and.resolveTo(true);
        await fixture.componentInstance.deleteFlashcard();
        expect(fakes.collectionRepository.deleteFlashcard).toHaveBeenCalledOnceWith('c1', flashcard);
    });
});
