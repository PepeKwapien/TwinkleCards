import { AfterViewInit, Component, Input, OnChanges, OnDestroy, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { CollectionDocument } from 'src/app/models/documents/collection.document';
import { CollectionRepositoryService } from 'src/app/services/collection-repository/collection-repository.service';
import { FlashcardImportService } from 'src/app/services/flashcard-import/flashcard-import.service';
import { LanguageService } from 'src/app/services/language/language.service';
import { ModalService } from 'src/app/services/modal/modal.service';
import { FlashcardImportFieldComponent } from '../flashcard-import-field/flashcard-import-field.component';

/** The window for importing flashcards into an existing collection, or updating those that it has. */
@Component({
    selector: 'app-flashcard-import-form',
    templateUrl: './flashcard-import-form.component.html',
    providers: [FlashcardImportService],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class FlashcardImportFormComponent implements OnChanges, AfterViewInit, OnDestroy {
    @Input({ required: true }) collectionId!: string;
    @Input({ required: true }) collection!: CollectionDocument;

    @ViewChild(FlashcardImportFieldComponent) field!: FlashcardImportFieldComponent;

    private _isClosed: boolean = false;

    public get formTitle(): string {
        return this._languageService.languageResouce.importFlashcardsTitle;
    }

    public get fileText(): string {
        return this._languageService.languageResouce.csvFile;
    }

    public get importButtonText(): string {
        const { importButton, saving } = this._languageService.languageResouce;
        return this._flashcardImport.isSaving ? saving : importButton;
    }

    public get canImport(): boolean {
        return this._flashcardImport.isReady && !this._flashcardImport.isSaving;
    }

    constructor(
        private _flashcardImport: FlashcardImportService,
        private _collectionRepository: CollectionRepositoryService,
        private _modalService: ModalService,
        private _languageService: LanguageService
    ) {}

    ngOnChanges(): void {
        this._flashcardImport.setTarget(this.collection);
    }

    ngAfterViewInit(): void {
        this.field.focus();
    }

    ngOnDestroy(): void {
        this._isClosed = true;
    }

    public async importFlashcards(): Promise<void> {
        if (!this.canImport) {
            return;
        }

        await this._flashcardImport.save(async (flashcards) => {
            const { updates } = this._flashcardImport;

            if (updates.length > 0) {
                await this._collectionRepository.updateFlashcards(this.collectionId, updates, flashcards);
            } else {
                await this._collectionRepository.createFlashcards(this.collectionId, flashcards);
            }

            // While saving, this window may have been closed and another one opened
            if (!this._isClosed) {
                this._modalService.close();
            }
        });
    }
}
