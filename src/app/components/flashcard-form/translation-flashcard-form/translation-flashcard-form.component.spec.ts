import { Component, TemplateRef, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';
import { CollectionModule } from 'src/app/modules/collection/collection.module';
import { createFirebaseFakes } from 'src/app/testing/firebase-fakes';
import { TranslationFlashcardService } from 'src/app/services/flashcard/translation-flashcard/translation-flashcard.service';
import { TranslationFlashcardFormComponent } from './translation-flashcard-form.component';

@Component({
    template: '<ng-template #button>Save</ng-template>',
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
class ButtonHostComponent {
    @ViewChild('button', { static: true }) template!: TemplateRef<Element>;
}

describe('TranslationFlashcardFormComponent', () => {
    it('renders', async () => {
        TestBed.configureTestingModule({
            imports: [CollectionModule, NoopAnimationsModule, RouterTestingModule],
            declarations: [ButtonHostComponent],
            providers: [...createFirebaseFakes().providers, TranslationFlashcardService]
        });
        const host = TestBed.createComponent(ButtonHostComponent);
        host.detectChanges();
        const buttonTemplate = host.componentInstance.template;
        const fixture = TestBed.createComponent(TranslationFlashcardFormComponent);
        Object.assign(fixture.componentInstance, { formTitle: 'Title', buttonTemplate, buttonCallback: async () => {} });
        fixture.detectChanges();
        await fixture.whenStable();

        expect(fixture.nativeElement.textContent).toContain('Title');
    });
});
