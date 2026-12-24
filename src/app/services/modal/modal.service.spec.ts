import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { ModalService } from './modal.service';

describe('ModalService', () => {
    it('resolves a confirmation and hides the modal', async () => {
        const service = TestBed.inject(ModalService);

        const confirmed = service.getConfirmation();
        expect(await firstValueFrom(service.showModal$)).toBeTrue();
        service.confirm();
        expect(await confirmed).toBeTrue();
        expect(await firstValueFrom(service.showModal$)).toBeFalse();

        const cancelled = service.getConfirmation();
        service.close();
        expect(await cancelled).toBeFalse();
    });
});
