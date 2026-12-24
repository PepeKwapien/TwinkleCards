import { TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { createFirebaseFakes, OWNER_ID } from 'src/app/testing/firebase-fakes';
import { CollectionGroupFormService } from './collection-group-form.service';

describe('CollectionGroupFormService', () => {
    it('saves a group only when the form is complete', async () => {
        const { providers, userRepository } = createFirebaseFakes();
        TestBed.configureTestingModule({ imports: [ReactiveFormsModule, RouterTestingModule], providers });
        const service = TestBed.inject(CollectionGroupFormService);

        await service.createCollectionGroup();
        expect(userRepository.createCollectionGroup).not.toHaveBeenCalled();

        service.formGroup.setValue({ name: 'Group', color: 'blue' });
        await service.createCollectionGroup();
        expect(userRepository.createCollectionGroup).toHaveBeenCalledOnceWith(OWNER_ID, { name: 'Group', color: 'blue' });
    });
});
