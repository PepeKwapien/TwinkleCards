import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';
import { CollectionModule } from 'src/app/modules/collection/collection.module';
import { createFirebaseFakes, createDefinitionFlashcard } from 'src/app/testing/firebase-fakes';
import { EditDefinitionFlashcardFormComponent } from './edit-definition-flashcard-form.component';

describe('EditDefinitionFlashcardFormComponent', () => {
    it('renders', async () => {
        TestBed.configureTestingModule({
            imports: [CollectionModule, NoopAnimationsModule, RouterTestingModule],
            providers: [...createFirebaseFakes().providers]
        });
        const fixture = TestBed.createComponent(EditDefinitionFlashcardFormComponent);
        Object.assign(fixture.componentInstance, { collectionId: 'c1', flashcard: createDefinitionFlashcard('1', 'my term') });
        fixture.detectChanges();
        await fixture.whenStable();

        expect(fixture.nativeElement.querySelector('#frontsideFirst').value).toBe('my term');
    });
});
