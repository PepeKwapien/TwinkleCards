import { Injectable } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ModalService } from '../modal/modal.service';
import { UserIdInterceptorService } from '../user-id-interceptor/user-id-interceptor.service';
import { CollectionRepositoryService } from '../collection-repository/collection-repository.service';
import { CollectionInputs } from 'src/app/types/collection-inputs.type';
import { IBaseFlashcard } from 'src/app/models/documents/flashcards/base-flashcard.interface';

@Injectable({
    providedIn: 'root'
})
export class CollectionFormService {
    private _formGroup: FormGroup;
    // The new collection in the open form. Its id is known once it is saved, also when adding it to its group failed.
    private _newCollection: { id?: string } = {};

    public get formGroup(): FormGroup {
        return this._formGroup;
    }

    constructor(
        private _formBuilder: FormBuilder,
        private _modalService: ModalService,
        private _userIdInterceptor: UserIdInterceptorService,
        private _collectionRepository: CollectionRepositoryService
    ) {
        this._formGroup = this._formBuilder.group({
            name: ['', Validators.required],
            description: [''],
            isPublic: [false],
            type: ['', Validators.required],
            group: ['', Validators.required]
        });
    }

    public async createCollection(flashcards: IBaseFlashcard[] = []): Promise<void> {
        if (!this._formGroup.valid) {
            return;
        }

        const collectionInputs = this._formGroup.value as CollectionInputs;
        const newCollection = this._newCollection;
        newCollection.id = await this._userIdInterceptor.createCollection(collectionInputs, flashcards, newCollection.id);
        await this._userIdInterceptor.createCollectionReference(collectionInputs.group, newCollection.id, collectionInputs.name);

        // While saving, the form may have been closed and another window opened
        if (newCollection === this._newCollection) {
            this._modalService.close();
        }
    }

    public async updateCollection(collectionId: string): Promise<void> {
        const collectionInputs = this._formGroup.value as CollectionInputs;
        await this._collectionRepository.updateCollection(collectionId, collectionInputs);
        await this._userIdInterceptor.updateCollectionReference(collectionInputs.group, collectionId, collectionInputs.name);
    }

    public setCollectionGroup(collectionGroupName: string): void {
        this._formGroup.patchValue({ group: collectionGroupName });
    }

    public patchFormGroupValue(collectionInputs: CollectionInputs) {
        this._formGroup.patchValue(collectionInputs);
    }

    public resetFormGroup(): void {
        this._newCollection = {};
        this._formGroup.reset({
            isPublic: false,
            description: null
        });
    }
}

