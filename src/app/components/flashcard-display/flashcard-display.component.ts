import { animate, group, query, style, transition, trigger } from '@angular/animations';
import { Component, Input, OnInit, ChangeDetectionStrategy } from '@angular/core';
import {
    getFrontsideFlashcardHeader,
    getFrontsideFlashcardBody,
    getBacksideFlashcardHeader,
    getBacksideFlashcardBody
} from 'src/app/helpers/flashcard.helper';
import { isFlipClick } from 'src/app/helpers/flip.helper';
import { IBaseFlashcard } from 'src/app/models/documents/flashcards/base-flashcard.interface';
import { IFlashcardWithFlipState } from 'src/app/types/flashcard-with-flip-state.type';
import { ModalService } from 'src/app/services/modal/modal.service';
import { MarkFlashcardsService } from 'src/app/services/mark-flashcards/mark-flashcards.service';
import { LanguageService } from 'src/app/services/language/language.service';

const slideCards = (enterFrom: string, leaveTo: string) =>
    group([
        query(':enter', [
            style({ transform: `translateX(${enterFrom}) rotate(3deg)`, opacity: 0 }),
            animate('0.35s ease-out', style({ transform: 'none', opacity: 1 }))
        ]),
        query(':leave', [animate('0.35s ease-out', style({ transform: `translateX(${leaveTo}) rotate(-3deg)`, opacity: 0 }))])
    ]);

@Component({
    selector: 'app-flashcard-display',
    templateUrl: './flashcard-display.component.html',
    styleUrls: ['./flashcard-display.component.scss'],
    animations: [trigger('slide', [transition(':increment', slideCards('60%', '-60%')), transition(':decrement', slideCards('-60%', '60%'))])],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class FlashcardDisplayComponent implements OnInit {
    @Input({ required: true }) flashcards!: IFlashcardWithFlipState[];
    @Input({ required: true, alias: 'flipState' }) initFlipState!: boolean;
    @Input() isUserOwner: boolean = false;

    private _index = 0;

    public get isTherePrevious(): boolean {
        return this._index !== 0;
    }

    public get isThereNext(): boolean {
        return this._index !== this.flashcards.length - 1;
    }

    public get index(): number {
        return this._index;
    }

    public get flipText() {
        return this._languageService.languageResouce.flip;
    }

    public get learnedText() {
        return this._languageService.languageResouce.learned;
    }

    public get previousText() {
        return this._languageService.languageResouce.previousFlashcard;
    }

    public get nextText() {
        return this._languageService.languageResouce.nextFlashcard;
    }

    public get closeText() {
        return this._languageService.languageResouce.close;
    }

    constructor(
        private _modalService: ModalService,
        private _markFlashcardService: MarkFlashcardsService,
        private _languageService: LanguageService
    ) {}

    ngOnInit(): void {
        let currentIndex = this.flashcards.length;

        while (currentIndex != 0) {
            let randomIndex = Math.floor(Math.random() * currentIndex);
            currentIndex--;

            [this.flashcards[currentIndex], this.flashcards[randomIndex]] = [
                this.flashcards[randomIndex],
                this.flashcards[currentIndex]
            ];
        }
    }

    public getFrontsideFlashcardHeader(flashcard: IBaseFlashcard): string {
        return getFrontsideFlashcardHeader(flashcard);
    }

    public getFrontsideFlashcardBody(flashcard: IBaseFlashcard): string {
        return getFrontsideFlashcardBody(flashcard);
    }

    public getBacksideFlashcardHeader(flashcard: IBaseFlashcard): string {
        return getBacksideFlashcardHeader(flashcard);
    }

    public getBacksideFlashcardBody(flashcard: IBaseFlashcard): string {
        return getBacksideFlashcardBody(flashcard);
    }

    public close(): void {
        this._modalService.close();
    }

    public onCardClick($event: Event, flashcardWithFlipState: IFlashcardWithFlipState): void {
        if (isFlipClick($event)) {
            this.flip(flashcardWithFlipState);
        }
    }

    public flip(flashcardWithFlipState: IFlashcardWithFlipState): void {
        flashcardWithFlipState.flipped = !flashcardWithFlipState.flipped;
    }

    public isFlashcardMarked(flashcardId: string) {
        return this._markFlashcardService.isFlashcardMarked(flashcardId);
    }

    public async toggleFlashcard(flashcardId: string) {
        await this._markFlashcardService.toggleFlashcardMark(flashcardId);
    }

    public previous(): void {
        if (this.isTherePrevious) {
            this._index--;
        }
    }

    public next(): void {
        if (this.isThereNext) {
            this._index++;
        }
    }
}
