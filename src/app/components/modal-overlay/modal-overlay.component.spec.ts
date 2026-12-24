import { TestBed } from '@angular/core/testing';
import { ModalService } from 'src/app/services/modal/modal.service';
import { ModalOverlayComponent } from './modal-overlay.component';

describe('ModalOverlayComponent', () => {
    it('shows the confirmation text and returns the decision', async () => {
        TestBed.configureTestingModule({ declarations: [ModalOverlayComponent] });
        const fixture = TestBed.createComponent(ModalOverlayComponent);
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('.modal-overlay-container')).toBeNull();

        const decision = TestBed.inject(ModalService).getConfirmation({ title: 'Sure?', description: 'Really' });
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('Sure?');

        fixture.nativeElement.querySelector('.confirm-button').click();
        fixture.detectChanges();
        expect(await decision).toBeTrue();
        expect(fixture.nativeElement.querySelector('.modal-overlay-container')).toBeNull();
    });
});
