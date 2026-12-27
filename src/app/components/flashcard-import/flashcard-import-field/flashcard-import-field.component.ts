import { Component, ElementRef, Input, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import {
    getBacksideFlashcardBody,
    getBacksideFlashcardHeader,
    getFrontsideFlashcardBody,
    getFrontsideFlashcardHeader
} from 'src/app/helpers/flashcard.helper';
import { FLASHCARD_COLUMNS } from 'src/app/helpers/flashcard-import.helper';
import { IBaseFlashcard } from 'src/app/models/documents/flashcards/base-flashcard.interface';
import { FlashcardImportService } from 'src/app/services/flashcard-import/flashcard-import.service';
import { LanguageService } from 'src/app/services/language/language.service';
import {
    FlashcardChange,
    FlashcardImportPreview,
    FlashcardImportRowError,
    FlashcardUpdate
} from 'src/app/types/flashcard-import.type';

/**
 * Chooses a CSV file and previews what it adds and updates.
 * The parent provides FlashcardImportService, sets its target and saves.
 */
@Component({
    selector: 'app-flashcard-import-field',
    templateUrl: './flashcard-import-field.component.html',
    styleUrls: ['./flashcard-import-field.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class FlashcardImportFieldComponent {
    @Input({ required: true }) label!: string;
    @Input() optional: boolean = false;

    @ViewChild('fileInput', { static: true }) fileInput!: ElementRef<HTMLInputElement>;

    public readonly previewLimit = 50;

    public get columns(): { name: string; required: boolean }[] {
        const type = this._flashcardImport.type;
        return type
            ? FLASHCARD_COLUMNS[type].map(({ text, required }) => ({ name: this._languageService.languageResouce[text], required }))
            : [];
    }

    public get isTypeChosen(): boolean {
        return this._flashcardImport.type !== undefined;
    }

    public get canUpdate(): boolean {
        return this._flashcardImport.canUpdate;
    }

    public get isSaving(): boolean {
        return this._flashcardImport.isSaving;
    }

    public get isSaveFailed(): boolean {
        return this._flashcardImport.isSaveFailed;
    }

    public get fileName(): string | undefined {
        return this._flashcardImport.fileName;
    }

    /** Shown in place of the file's name when there is none. */
    public get noFileText(): string {
        if (!this.isTypeChosen) {
            return this._languageService.languageResouce.chooseCollectionTypeFirst;
        }

        return this.optional ? this.optionalText : '';
    }

    public get preview(): FlashcardImportPreview | undefined {
        return this._flashcardImport.preview;
    }

    public get newCount(): number {
        return this._flashcardImport.newCount;
    }

    public get updateCount(): number {
        return this._flashcardImport.updates.length;
    }

    public get previewedUpdates(): FlashcardUpdate[] {
        return this._flashcardImport.updates.slice(0, this.previewLimit);
    }

    public get previewedFlashcards(): IBaseFlashcard[] {
        return this._flashcardImport.newFlashcards.slice(0, this.previewLimit);
    }

    public get previewedRowErrors(): FlashcardImportRowError[] {
        return this.preview?.rowErrors.slice(0, this.previewLimit) ?? [];
    }

    public get errorText(): string | undefined {
        const error = this._flashcardImport.error;
        const texts = this._languageService.languageResouce;

        switch (error?.reason) {
            case undefined:
                return undefined;
            case 'fileTooLarge':
                return texts.fileTooLarge;
            case 'notReadable':
                return texts.fileNotReadable;
            case 'noRows':
                return texts.noFlashcardsInFile;
            case 'collectionTooLarge':
                return texts.collectionTooLarge;
            case 'changesTooLarge':
                return texts.changesTooLarge;
            case 'unclosedQuote':
                return texts.getUnclosedQuoteError(error.row);
            case 'missingColumns':
                return texts.getMissingColumnsError(error.columns.map((column) => texts[column]).join(', '));
            case 'repeatedColumn':
                return texts.getRepeatedColumnError(error.name);
        }
    }

    public get optionalText(): string {
        return this._languageService.languageResouce.optional;
    }

    public get expectedColumnsText(): string {
        return this._languageService.languageResouce.expectedColumns;
    }

    public get updateHintText(): string {
        return this._languageService.languageResouce.updateFlashcardsHint;
    }

    public get chooseFileText(): string {
        return this._languageService.languageResouce.chooseFile;
    }

    public get removeFileText(): string {
        return this._languageService.languageResouce.removeFile;
    }

    public get toAddText(): string {
        return this._languageService.languageResouce.getFlashcardsToAdd(this.newCount);
    }

    public get toUpdateText(): string {
        return this._languageService.languageResouce.getFlashcardsToUpdate(this.updateCount);
    }

    public get unchangedText(): string {
        return this._languageService.languageResouce.getUnchangedFlashcards(this.preview?.unchangedCount ?? 0);
    }

    public get duplicatesText(): string {
        return this._languageService.languageResouce.getDuplicatesSkipped(this.preview?.duplicateCount ?? 0);
    }

    public get rowsWithErrorsText(): string {
        return this._languageService.languageResouce.getRowsWithErrorsSkipped(this.preview?.rowErrors.length ?? 0);
    }

    public get ignoredColumnsText(): string {
        return this._languageService.languageResouce.getIgnoredColumns(this.preview?.ignoredColumns.join(', ') ?? '');
    }

    public get beforeText(): string {
        return this._languageService.languageResouce.textBefore;
    }

    public get afterText(): string {
        return this._languageService.languageResouce.textAfter;
    }

    public get noTextBeforeText(): string {
        return this._languageService.languageResouce.noTextBefore;
    }

    public get nothingToImportText(): string {
        return this._languageService.languageResouce.nothingToImport;
    }

    public get notSavedText(): string {
        return this._languageService.languageResouce.flashcardsNotSaved;
    }

    constructor(private _flashcardImport: FlashcardImportService, private _languageService: LanguageService) {}

    public async chooseFile(): Promise<void> {
        const input = this.fileInput.nativeElement;
        const file = input.files?.[0];
        // Otherwise choosing the same file again, after correcting it, would change nothing
        input.value = '';

        if (file) {
            await this._flashcardImport.chooseFile(file);
        }
    }

    public removeFile(): void {
        this._flashcardImport.removeFile();
        // The button that had the focus is gone
        this.focus();
    }

    public focus(): void {
        this.fileInput.nativeElement.focus();
    }

    public getMoreText(count: number): string {
        return this._languageService.languageResouce.getAndMore(count - this.previewLimit);
    }

    public getRowErrorText(error: FlashcardImportRowError): string {
        const texts = this._languageService.languageResouce;

        switch (error.reason) {
            case 'missingValue':
                return texts.getMissingValueError(error.row, error.column);
            case 'tooManyValues':
                return texts.getTooManyValuesError(error.row);
            case 'repeatedId':
                return texts.getRepeatedIdError(error.row, error.firstRow);
        }
    }

    /** The word or term by which the user knows the card. */
    public getTitle({ flashcard }: FlashcardUpdate): string {
        return getFrontsideFlashcardHeader(flashcard);
    }

    public getFieldName({ text }: FlashcardChange): string {
        return this._languageService.languageResouce[text];
    }

    public getSides(flashcard: IBaseFlashcard): { header: string; body: string }[] {
        return [
            { header: getFrontsideFlashcardHeader(flashcard), body: getFrontsideFlashcardBody(flashcard) },
            { header: getBacksideFlashcardHeader(flashcard), body: getBacksideFlashcardBody(flashcard) }
        ];
    }
}
