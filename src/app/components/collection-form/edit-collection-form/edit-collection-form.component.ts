import { Component, Input, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ICollectionReference } from 'src/app/models/documents/collection-reference.document';
import { IUserCollectionGroup } from 'src/app/models/documents/user-collection-group.document';
import { CollectionFormService } from 'src/app/services/collection-form/collection-form.service';
import { CollectionRepositoryService } from 'src/app/services/collection-repository/collection-repository.service';
import { LanguageService } from 'src/app/services/language/language.service';
import { ModalService } from 'src/app/services/modal/modal.service';

@Component({
    selector: 'app-edit-collection-form',
    templateUrl: './edit-collection-form.component.html',
    styleUrls: ['./edit-collection-form.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class EditCollectionFormComponent implements OnInit {
    @Input({ required: true }) collectionReference!: ICollectionReference;
    @Input({ required: true }) collectionGroup!: IUserCollectionGroup;

    public get saveButtonText() {
        return this._languageService.languageResouce.saveButton;
    }

    public get formTitle() {
        return this._languageService.languageResouce.editCollectionTitle;
    }

    constructor(
        private _collectionFormService: CollectionFormService,
        private _collectionRepository: CollectionRepositoryService,
        private _modalService: ModalService,
        private _languageService: LanguageService
    ) {}

    async ngOnInit() {
        const collectionDocument = await this._collectionRepository.readCollection(this.collectionReference.id);

        if (!collectionDocument) {
            this._modalService.close();
            return;
        }

        this._collectionFormService.patchFormGroupValue({
            name: this.collectionReference.name,
            description: collectionDocument.description ?? null,
            isPublic: collectionDocument.isPublic,
            type: collectionDocument.type,
            group: this.collectionGroup.name
        });
    }

    public editCollectionCallback() {
        return async () => {
            await this._collectionFormService.updateCollection(this.collectionReference.id);
            this._modalService.close();
        };
    }
}
