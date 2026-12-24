import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';
import { CollectionModule } from 'src/app/modules/collection/collection.module';
import { createDefinitionFlashcard, createFirebaseFakes } from 'src/app/testing/firebase-fakes';
import { FlashcardDisplayComponent } from './flashcard-display.component';

describe('FlashcardDisplayComponent', () => {
    it('shuffles without losing cards and stops at both ends', () => {
        TestBed.configureTestingModule({
            imports: [CollectionModule, NoopAnimationsModule, RouterTestingModule],
            providers: createFirebaseFakes().providers
        });
        const fixture = TestBed.createComponent(FlashcardDisplayComponent);
        const component = fixture.componentInstance;
        component.flashcards = ['1', '2'].map((id) => ({ flashcard: createDefinitionFlashcard(id), flipped: false }));
        fixture.detectChanges();

        expect(component.flashcards.map(({ flashcard }) => flashcard.id).sort()).toEqual(['1', '2']);
        component.previous();
        expect(component.index).toBe(0);
        component.next();
        component.next();
        expect(component.index).toBe(1);
        expect(component.isThereNext).toBeFalse();
    });
});
