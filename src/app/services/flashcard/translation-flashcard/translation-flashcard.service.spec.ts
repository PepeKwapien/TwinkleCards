import { TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { createTranslationFlashcard, createFirebaseFakes } from 'src/app/testing/firebase-fakes';
import { TranslationFlashcardService } from './translation-flashcard.service';

describe('TranslationFlashcardService', () => {
    const formValue = {
            frontside: { word: 'neko', sentence: 'neko desu' },
            backside: { translation: 'cat', translatedSentence: 'it is a cat' }
        };
    const content = { word: 'neko', sentence: 'neko desu', translation: 'cat', translatedSentence: 'it is a cat' };

    function setup() {
        const fakes = createFirebaseFakes();
        TestBed.configureTestingModule({
            imports: [ReactiveFormsModule],
            providers: [...fakes.providers, TranslationFlashcardService]
        });
        return { ...fakes, service: TestBed.inject(TranslationFlashcardService) };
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
        const original = createTranslationFlashcard('1');
        service.formGroup.setValue(formValue);
        await service.updateFlashcard('c1', original);

        const [collectionId, saved] = collectionRepository.updateFlashcard.calls.mostRecent().args;
        expect(collectionId).toBe('c1');
        expect(saved as unknown).toEqual({ ...content, id: '1', createdAt: original.createdAt });
    });
});
