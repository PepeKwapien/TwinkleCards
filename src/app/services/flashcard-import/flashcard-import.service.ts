import { Injectable } from '@angular/core';
import { getStoredSize } from 'src/app/helpers/document-size.helper';
import { getFlashcardKey, readFlashcards } from 'src/app/helpers/flashcard-import.helper';
import { IBaseFlashcard } from 'src/app/models/documents/flashcards/base-flashcard.interface';
import { CollectionType } from 'src/app/types/collection-type.type';
import { FlashcardImportContent, FlashcardImportFileError, FlashcardImportRow } from 'src/app/types/flashcard-import.type';

const MAX_FILE_SIZE = 5 * 1024 * 1024;
// A Firestore document can hold 1,048,576 bytes. The rest is left for learned marks and later edits.
const MAX_COLLECTION_SIZE = 900_000;

/** The collection that receives the flashcards: a stored one, or the values of the form for a new one. */
export type FlashcardImportTarget = {
    type: CollectionType | '' | null;
    flashcards?: IBaseFlashcard[];
};

/** One import: the chosen file, what will be added from it, and the save. Provide it in the component that saves. */
@Injectable()
export class FlashcardImportService {
    private _target: FlashcardImportTarget = { type: '' };
    private _file: File | undefined;
    private _text: string | undefined;
    private _fileError: FlashcardImportFileError | undefined;
    private _contentError: FlashcardImportFileError | undefined;
    private _content: FlashcardImportContent | undefined;
    private _newRows: FlashcardImportRow[] = [];
    private _isCollectionTooLarge: boolean = false;
    private _firstCreationTime: number | undefined;
    private _isSaving: boolean = false;
    private _isSaveFailed: boolean = false;

    public get type(): CollectionType | undefined {
        return this._target.type || undefined;
    }

    public get fileName(): string | undefined {
        return this._file?.name;
    }

    public get error(): FlashcardImportFileError | undefined {
        return this._fileError ?? this._contentError ?? (this._isCollectionTooLarge ? { reason: 'collectionTooLarge' } : undefined);
    }

    /** What was found in the file. Undefined without a file, or when the file cannot be used. */
    public get content(): FlashcardImportContent | undefined {
        return this.error ? undefined : this._content;
    }

    public get newFlashcards(): IBaseFlashcard[] {
        return this._newRows.map(({ flashcard }) => flashcard);
    }

    public get newCount(): number {
        return this._newRows.length;
    }

    /** Rows repeated in the file, and rows that are already in the collection. */
    public get duplicateCount(): number {
        return this._content ? this._content.repeatedRows + this._content.rows.length - this._newRows.length : 0;
    }

    /** Whether there is a file with something to save. */
    public get isReady(): boolean {
        return this.content !== undefined && this._newRows.length > 0;
    }

    /** Whether a file is chosen that cannot be saved, or that is still being read. */
    public get isBlocked(): boolean {
        return this._file !== undefined && !this.isReady;
    }

    public get isSaving(): boolean {
        return this._isSaving;
    }

    public get isSaveFailed(): boolean {
        return this._isSaveFailed;
    }

    /** Call it again whenever the collection changes, for example after an edit in another tab. */
    public setTarget(target: FlashcardImportTarget): void {
        const isTypeChanged = target.type !== this._target.type;
        this._target = target;

        if (isTypeChanged) {
            this._readText();
        } else {
            this._compareWithCollection();
        }
    }

    public async chooseFile(file: File): Promise<void> {
        this.removeFile();
        this._file = file;

        if (file.size > MAX_FILE_SIZE) {
            this._fileError = { reason: 'fileTooLarge' };
            return;
        }

        const text = await this._decode(file);

        // Another file may have been chosen in the meantime
        if (this._file !== file) {
            return;
        }

        if (text === undefined) {
            this._fileError = { reason: 'notReadable' };
        } else {
            this._text = text;
            this._readText();
        }
    }

    public removeFile(): void {
        this._file = undefined;
        this._text = undefined;
        this._fileError = undefined;
        this._isSaveFailed = false;
        this._readText();
    }

    /**
     * Passes the new flashcards to the given function, or none when no file is chosen.
     * They are identical when saving again after a failure, so they cannot be added twice.
     */
    public async save(write: (flashcards: IBaseFlashcard[]) => Promise<void>): Promise<void> {
        if (this._isSaving || this.isBlocked) {
            return;
        }

        this._isSaving = true;
        this._isSaveFailed = false;

        try {
            await write(this._createFlashcards());
        } catch (error) {
            if (!this._file) {
                throw error;
            }

            console.error(error);
            this._isSaveFailed = true;
        } finally {
            this._isSaving = false;
        }
    }

    private async _decode(file: File): Promise<string | undefined> {
        try {
            // Also removes the byte order mark
            const text = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer());
            // Text files have no null characters. UTF-16 and binary files do.
            return text.includes('\0') ? undefined : text;
        } catch {
            return undefined;
        }
    }

    private _readText(): void {
        this._contentError = undefined;
        this._content = undefined;
        this._firstCreationTime = undefined;

        if (this._text !== undefined && this.type) {
            const result = readFlashcards(this._text, this.type);

            if ('reason' in result) {
                this._contentError = result;
            } else {
                this._content = result;
            }
        }

        this._compareWithCollection();
    }

    private _compareWithCollection(): void {
        this._newRows = [];
        this._isCollectionTooLarge = false;

        if (!this._content || !this.type) {
            return;
        }

        // The collection includes the imported flashcards as soon as saving starts. They are not duplicates of themselves.
        const importedIds = new Set(this._content.rows.map(({ flashcard }) => flashcard.id));
        const flashcards = (this._target.flashcards ?? []).filter(({ id }) => !importedIds.has(id));
        const type = this.type;
        const existingKeys = new Set(flashcards.map((flashcard) => getFlashcardKey(flashcard, type)));

        this._newRows = this._content.rows.filter(({ key }) => !existingKeys.has(key));

        const sizeAfterImport = this._newRows.reduce(
            (total, { size }) => total + size,
            getStoredSize({ ...this._target, flashcards })
        );
        this._isCollectionTooLarge = this._newRows.length > 0 && sizeAfterImport > MAX_COLLECTION_SIZE;
    }

    /** Sorting by date must keep the order of the file, so each flashcard is a millisecond newer than the previous one. */
    private _createFlashcards(): IBaseFlashcard[] {
        if (!this._content) {
            return [];
        }

        const rows = this._content.rows;
        const firstCreationTime = (this._firstCreationTime ??= Math.max(
            this._getLastCreationTime() + 1,
            Date.now() - rows.length + 1
        ));
        const newRows = new Set(this._newRows);

        return rows.flatMap((row, index) =>
            newRows.has(row) ? [{ ...row.flashcard, createdAt: new Date(firstCreationTime + index) }] : []
        );
    }

    private _getLastCreationTime(): number {
        return (this._target.flashcards ?? []).reduce(
            (last, { createdAt }) => Math.max(last, (createdAt instanceof Date ? createdAt : createdAt.toDate()).getTime()),
            0
        );
    }
}
