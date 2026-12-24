import { TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { createDefinitionFlashcard, createFirebaseFakes } from 'src/app/testing/firebase-fakes';
import { DefinitionFlashcardService } from './definition-flashcard.service';

describe('DefinitionFlashcardService', () => {
    const formValue = { frontside: { term: 'Cat' }, backside: { definition: 'an animal' } };
    const content = { term: 'Cat', definition: 'an animal' };

    function setup() {
        const fakes = createFirebaseFakes();
        TestBed.configureTestingModule({
            imports: [ReactiveFormsModule],
            providers: [...fakes.providers, DefinitionFlashcardService]
        });
        return { ...fakes, service: TestBed.inject(DefinitionFlashcardService) };
    }

    it('does not save an incomplete form', async () => {
        const { service, collectionRepository } = setup();
        await service.createFlashcard('c1');
        expect(collectionRepository.createFlashcard).not.toHaveBeenCalled();
    });

    it('creates a flashcard with a new id', async () => {
        const { service, collectionRepository } = setup();
        service.formGroup.setValue(formValue);
        await service.createFlashcard('c1');

        expect(collectionRepository.createFlashcard).toHaveBeenCalledOnceWith('c1', {
            ...content,
            id: jasmine.any(String) as unknown as string,
            createdAt: jasmine.any(Date) as unknown as Date
        } as never);
    });

    it('keeps the id and creation date when editing', async () => {
        const { service, collectionRepository } = setup();
        const original = createDefinitionFlashcard('1');
        service.formGroup.setValue(formValue);
        await service.updateFlashcard('c1', original);

        const [collectionId, saved] = collectionRepository.updateFlashcard.calls.mostRecent().args;
        expect(collectionId).toBe('c1');
        expect(saved as unknown).toEqual({ ...content, id: '1', createdAt: original.createdAt });
    });
});
