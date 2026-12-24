import { Component, TemplateRef, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';
import { CollectionModule } from 'src/app/modules/collection/collection.module';
import { createFirebaseFakes } from 'src/app/testing/firebase-fakes';
import { DefinitionFlashcardService } from 'src/app/services/flashcard/definition-flashcard/definition-flashcard.service';
import { DefinitionFlashcardFormComponent } from './definition-flashcard-form.component';

@Component({
    template: '<ng-template #button>Save</ng-template>',
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
class ButtonHostComponent {
    @ViewChild('button', { static: true }) template!: TemplateRef<Element>;
}

describe('DefinitionFlashcardFormComponent', () => {
    it('renders', async () => {
        TestBed.configureTestingModule({
            imports: [CollectionModule, NoopAnimationsModule, RouterTestingModule],
            declarations: [ButtonHostComponent],
            providers: [...createFirebaseFakes().providers, DefinitionFlashcardService]
        });
        const host = TestBed.createComponent(ButtonHostComponent);
        host.detectChanges();
        const buttonTemplate = host.componentInstance.template;
        const fixture = TestBed.createComponent(DefinitionFlashcardFormComponent);
        Object.assign(fixture.componentInstance, { formTitle: 'Title', buttonTemplate, buttonCallback: async () => {} });
        fixture.detectChanges();
        await fixture.whenStable();

        expect(fixture.nativeElement.textContent).toContain('Title');
    });
});
