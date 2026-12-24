import { Component, TemplateRef, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';
import { HomeModule } from 'src/app/modules/home/home.module';
import { createFirebaseFakes } from 'src/app/testing/firebase-fakes';
import { CollectionGroupFormBodyComponent } from './collection-group-form-body.component';

@Component({
    template: '<ng-template #button>Save</ng-template>',
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
class ButtonHostComponent {
    @ViewChild('button', { static: true }) template!: TemplateRef<Element>;
}

describe('CollectionGroupFormBodyComponent', () => {
    it('renders', async () => {
        TestBed.configureTestingModule({
            imports: [HomeModule, NoopAnimationsModule, RouterTestingModule],
            declarations: [ButtonHostComponent],
            providers: [...createFirebaseFakes().providers]
        });
        const host = TestBed.createComponent(ButtonHostComponent);
        host.detectChanges();
        const buttonTemplate = host.componentInstance.template;
        const fixture = TestBed.createComponent(CollectionGroupFormBodyComponent);
        Object.assign(fixture.componentInstance, { buttonTemplate, buttonCallback: async () => {} });
        fixture.detectChanges();
        await fixture.whenStable();

        expect(fixture.nativeElement.textContent).toContain('Save');
    });
});
