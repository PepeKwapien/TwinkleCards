import { TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { createFirebaseFakes, OWNER_ID } from 'src/app/testing/firebase-fakes';
import { CollectionInputs } from 'src/app/types/collection-inputs.type';
import { CollectionFormService } from './collection-form.service';

describe('CollectionFormService', () => {
    const inputs: CollectionInputs = { name: 'Deck', description: null, isPublic: false, type: 'definition', group: 'Group' };

    function setup() {
        const fakes = createFirebaseFakes();
        TestBed.configureTestingModule({ imports: [ReactiveFormsModule, RouterTestingModule], providers: fakes.providers });
        return { ...fakes, service: TestBed.inject(CollectionFormService) };
    }

    it('does not save an incomplete form', async () => {
        const { service, collectionRepository } = setup();
        await service.createCollection();
        expect(collectionRepository.createCollection).not.toHaveBeenCalled();
    });

    it('creates the collection and its reference in the group', async () => {
        const { service, collectionRepository, userRepository } = setup();
        service.patchFormGroupValue(inputs);
        await service.createCollection();

        expect(collectionRepository.createCollection).toHaveBeenCalledOnceWith(OWNER_ID, inputs);
        expect(userRepository.createCollectionReference).toHaveBeenCalledOnceWith(OWNER_ID, 'Group', 'new-id', 'Deck');
    });

    it('renames the collection in both places', async () => {
        const { service, collectionRepository, userRepository } = setup();
        service.patchFormGroupValue({ ...inputs, name: 'Renamed' });
        await service.updateCollection('c1');

        expect(collectionRepository.updateCollection).toHaveBeenCalledOnceWith('c1', { ...inputs, name: 'Renamed' });
        expect(userRepository.updateCollectionReference).toHaveBeenCalledOnceWith(OWNER_ID, 'Group', 'c1', 'Renamed');
    });
});
