import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';
import { CollectionModule } from 'src/app/modules/collection/collection.module';
import { createFirebaseFakes, createTranslationFlashcard } from 'src/app/testing/firebase-fakes';
import { EditTranslationFlashcardFormComponent } from './edit-translation-flashcard-form.component';

describe('EditTranslationFlashcardFormComponent', () => {
    it('renders', async () => {
        TestBed.configureTestingModule({
            imports: [CollectionModule, NoopAnimationsModule, RouterTestingModule],
            providers: [...createFirebaseFakes().providers]
        });
        const fixture = TestBed.createComponent(EditTranslationFlashcardFormComponent);
        Object.assign(fixture.componentInstance, { collectionId: 'c1', flashcard: createTranslationFlashcard('1', 'my word') });
        fixture.detectChanges();
        await fixture.whenStable();

        expect(fixture.nativeElement.querySelector('#frontsideFirst').value).toBe('my word');
    });
});
