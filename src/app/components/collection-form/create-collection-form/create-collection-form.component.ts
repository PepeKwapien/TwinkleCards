import { Component, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { Subscription } from 'rxjs';
import { CollectionFormService } from 'src/app/services/collection-form/collection-form.service';
import { FlashcardImportService } from 'src/app/services/flashcard-import/flashcard-import.service';
import { LanguageService } from 'src/app/services/language/language.service';

@Component({
    selector: 'app-create-collection-form',
    templateUrl: './create-collection-form.component.html',
    styleUrls: ['./create-collection-form.component.scss'],
    providers: [FlashcardImportService],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class CreateCollectionFormComponent implements OnDestroy {
    private _sub: Subscription;

    public get createButtonText() {
        const { createButton, saving } = this._languageService.languageResouce;
        return this._flashcardImport.isSaving ? saving : createButton;
    }

    public get fileText() {
        return this._languageService.languageResouce.flashcardsFromCsvFile;
    }

    public get isButtonDisabled(): boolean {
        return this._flashcardImport.isSaving || this._flashcardImport.isBlocked;
    }

    public get formTitle() {
        return this._languageService.languageResouce.createCollectionTitle;
    }

    constructor(
        private _collectionFormService: CollectionFormService,
        private _flashcardImport: FlashcardImportService,
        private _languageService: LanguageService
    ) {
        const { formGroup } = this._collectionFormService;
        this._flashcardImport.setTarget(formGroup.value);
        this._sub = formGroup.valueChanges.subscribe((value) => this._flashcardImport.setTarget(value));
    }

    ngOnDestroy(): void {
        this._sub.unsubscribe();
    }

    public createCollectionCallback() {
        return () => this._flashcardImport.save((flashcards) => this._collectionFormService.createCollection(flashcards));
    }
}

