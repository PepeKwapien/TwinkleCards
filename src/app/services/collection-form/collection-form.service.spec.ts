import { TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { createDefinitionFlashcard, createFirebaseFakes, OWNER_ID } from 'src/app/testing/firebase-fakes';
import { CollectionInputs } from 'src/app/types/collection-inputs.type';
import { ModalService } from '../modal/modal.service';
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

        expect(collectionRepository.createCollection).toHaveBeenCalledOnceWith(OWNER_ID, inputs, [], undefined);
        expect(userRepository.createCollectionReference).toHaveBeenCalledOnceWith(OWNER_ID, 'Group', 'new-id', 'Deck');
    });

    it('creates the collection together with its flashcards', async () => {
        const { service, collectionRepository } = setup();
        const flashcards = [createDefinitionFlashcard('1')];
        service.patchFormGroupValue(inputs);
        await service.createCollection(flashcards);

        expect(collectionRepository.createCollection).toHaveBeenCalledOnceWith(OWNER_ID, inputs, flashcards, undefined);
    });

    it('does not create a second collection after it could not be added to its group', async () => {
        const { service, collectionRepository, userRepository } = setup();
        const close = spyOn(TestBed.inject(ModalService), 'close');
        userRepository.createCollectionReference.and.returnValues(Promise.reject(new Error('refused')), Promise.resolve());
        service.patchFormGroupValue(inputs);

        await expectAsync(service.createCollection()).toBeRejectedWithError('refused');
        expect(close).not.toHaveBeenCalled();
        service.patchFormGroupValue({ ...inputs, name: 'Better name' });
        await service.createCollection();

        expect(collectionRepository.createCollection.calls.mostRecent().args).toEqual([
            OWNER_ID,
            { ...inputs, name: 'Better name' },
            [],
            'new-id'
        ]);
        expect(userRepository.createCollectionReference.calls.mostRecent().args).toEqual([
            OWNER_ID,
            'Group',
            'new-id',
            'Better name'
        ]);
        expect(close).toHaveBeenCalledTimes(1);
    });

    it('does not touch a form opened while an earlier collection was still being saved', async () => {
        const { service, collectionRepository } = setup();
        const close = spyOn(TestBed.inject(ModalService), 'close');
        let finish = (_: string) => {};
        collectionRepository.createCollection.and.returnValues(
            new Promise((resolve) => (finish = resolve)),
            Promise.resolve('second-id')
        );
        service.patchFormGroupValue(inputs);
        const firstSave = service.createCollection();
        service.resetFormGroup();
        finish('first-id');
        await firstSave;
        expect(close).not.toHaveBeenCalled();

        service.patchFormGroupValue(inputs);
        await service.createCollection();
        expect(collectionRepository.createCollection.calls.mostRecent().args[3]).toBeUndefined();
    });

    it('renames the collection in both places', async () => {
        const { service, collectionRepository, userRepository } = setup();
        service.patchFormGroupValue({ ...inputs, name: 'Renamed' });
        await service.updateCollection('c1');

        expect(collectionRepository.updateCollection).toHaveBeenCalledOnceWith('c1', { ...inputs, name: 'Renamed' });
        expect(userRepository.updateCollectionReference).toHaveBeenCalledOnceWith(OWNER_ID, 'Group', 'c1', 'Renamed');
    });
});
