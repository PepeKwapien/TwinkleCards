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
import { FlashcardImportContent, FlashcardImportRowError } from 'src/app/types/flashcard-import.type';

/** Chooses a CSV file and previews its flashcards. The parent provides FlashcardImportService, sets its target and saves. */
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

    public get content(): FlashcardImportContent | undefined {
        return this._flashcardImport.content;
    }

    public get newCount(): number {
        return this._flashcardImport.newCount;
    }

    public get duplicateCount(): number {
        return this._flashcardImport.duplicateCount;
    }

    public get previewedFlashcards(): IBaseFlashcard[] {
        return this._flashcardImport.newFlashcards.slice(0, this.previewLimit);
    }

    public get previewedRowErrors(): FlashcardImportRowError[] {
        return this.content?.rowErrors.slice(0, this.previewLimit) ?? [];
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

    public get chooseFileText(): string {
        return this._languageService.languageResouce.chooseFile;
    }

    public get removeFileText(): string {
        return this._languageService.languageResouce.removeFile;
    }

    public get toImportText(): string {
        return this._languageService.languageResouce.getFlashcardsToImport(this.newCount);
    }

    public get duplicatesText(): string {
        return this._languageService.languageResouce.getDuplicatesSkipped(this.duplicateCount);
    }

    public get rowsWithErrorsText(): string {
        return this._languageService.languageResouce.getRowsWithErrorsSkipped(this.content?.rowErrors.length ?? 0);
    }

    public get ignoredColumnsText(): string {
        return this._languageService.languageResouce.getIgnoredColumns(this.content?.ignoredColumns.join(', ') ?? '');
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
        return error.reason === 'missingValue'
            ? this._languageService.languageResouce.getMissingValueError(error.row, error.column)
            : this._languageService.languageResouce.getTooManyValuesError(error.row);
    }

    public getSides(flashcard: IBaseFlashcard): { header: string; body: string }[] {
        return [
            { header: getFrontsideFlashcardHeader(flashcard), body: getFrontsideFlashcardBody(flashcard) },
            { header: getBacksideFlashcardHeader(flashcard), body: getBacksideFlashcardBody(flashcard) }
        ];
    }
}
