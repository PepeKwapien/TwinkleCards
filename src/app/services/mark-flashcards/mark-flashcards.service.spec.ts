import { TestBed } from '@angular/core/testing';
import { createFirebaseFakes } from 'src/app/testing/firebase-fakes';
import { MarkFlashcardsService } from './mark-flashcards.service';

describe('MarkFlashcardsService', () => {
    it('unmarks marked flashcards and marks the others', async () => {
        const { providers, collectionRepository } = createFirebaseFakes();
        TestBed.configureTestingModule({ providers });
        const service = TestBed.inject(MarkFlashcardsService);
        service.collectionId = 'c1';
        service.markedFlashcards = ['1'];

        await service.toggleFlashcardMark('1');
        await service.toggleFlashcardMark('2');

        expect(collectionRepository.unmarkFlashcard).toHaveBeenCalledOnceWith('c1', '1');
        expect(collectionRepository.markFlashcard).toHaveBeenCalledOnceWith('c1', '2');
    });
});
