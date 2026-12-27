import { Component, Input, TemplateRef, ChangeDetectionStrategy } from '@angular/core';
import { ICollectionReference } from 'src/app/models/documents/collection-reference.document';
import { IUserCollectionGroup } from 'src/app/models/documents/user-collection-group.document';
import { CollectionFormService } from 'src/app/services/collection-form/collection-form.service';
import { CollectionRepositoryService } from 'src/app/services/collection-repository/collection-repository.service';
import { LanguageService } from 'src/app/services/language/language.service';
import { ModalService } from 'src/app/services/modal/modal.service';
import { UserIdInterceptorService } from 'src/app/services/user-id-interceptor/user-id-interceptor.service';

@Component({
    selector: 'app-collection-group',
    templateUrl: './collection-group.component.html',
    styleUrls: ['./collection-group.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class CollectionGroupComponent {
    @Input({ required: true }) collectionGroup!: IUserCollectionGroup;

    private _lastEditedCollection?: ICollectionReference;
    private _collectionsCollapsed: boolean;

    public get lastEditedCollection(): ICollectionReference | undefined {
        return this._lastEditedCollection;
    }

    public get collectionsCollapsed(): boolean {
        return this._collectionsCollapsed;
    }

    public get newCollectionText(): string {
        return this._languageService.languageResouce.createCollectionTitle;
    }

    public get editText(): string {
        return this._languageService.languageResouce.edit;
    }

    public get deleteText(): string {
        return this._languageService.languageResouce.delete;
    }

    constructor(
        private _modalService: ModalService,
        private _userIdInterceptorService: UserIdInterceptorService,
        private _collectionFormService: CollectionFormService,
        private _collectionRepository: CollectionRepositoryService,
        private _languageService: LanguageService
    ) {
        this._collectionsCollapsed = false;
    }

    public toggleCollections() {
        this._collectionsCollapsed = !this._collectionsCollapsed;
    }

    public openModal(modalTemplate: TemplateRef<Element>) {
        this._modalService.open(modalTemplate);
    }

    public async deleteGroup() {
        if (this.collectionGroup === undefined) {
            return;
        }

        const result = await this._modalService.getConfirmation({
            title: this._languageService.languageResouce.getDeleteGroupTitle(this.collectionGroup.name),
            description: this._languageService.languageResouce.deleteCollectionGroupDescription,
            confirmation: this._languageService.languageResouce.irreversibleConfirmation,
            color: this.collectionGroup.color
        });

        if (result) {
            for (let collectionRef of this.collectionGroup.collections) {
                await this._collectionRepository.deleteCollection(collectionRef.id);
            }
            await this._userIdInterceptorService.deleteCollectionGroup(this.collectionGroup);
        }
    }

    public openEditCollectionModal(collection: ICollectionReference, formTemplate: TemplateRef<Element>) {
        this._lastEditedCollection = collection;
        this._modalService.open(formTemplate);
    }

    public openCreateCollectionModal(collectionGroupForm: TemplateRef<Element>) {
        this._collectionFormService.setCollectionGroup(this.collectionGroup.name);
        this._modalService.open(collectionGroupForm);
    }

    public async confirmCollectionDelete(collection: ICollectionReference) {
        const result = await this._modalService.getConfirmation({
            title: this._languageService.languageResouce.getDeleteCollectionTitle(collection.name),
            description: this._languageService.languageResouce.deleteCollectionDescription,
            confirmation: this._languageService.languageResouce.irreversibleConfirmation,
            color: this.collectionGroup.color
        });

        if (result) {
            await this._userIdInterceptorService.deleteCollectionReference(this.collectionGroup.name, collection);
            await this._collectionRepository.deleteCollection(collection.id);
        }
    }
}
