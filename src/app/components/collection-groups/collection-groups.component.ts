import { Component, TemplateRef, ChangeDetectionStrategy } from '@angular/core';
import { Observable } from 'rxjs';
import { IUserCollectionGroup } from 'src/app/models/documents/user-collection-group.document';
import { UserDocument } from 'src/app/models/documents/user.document';
import { AuthService } from 'src/app/services/auth/auth.service';
import { LanguageService } from 'src/app/services/language/language.service';
import { ModalService } from 'src/app/services/modal/modal.service';

@Component({
    selector: 'app-collection-groups',
    templateUrl: './collection-groups.component.html',
    styleUrls: ['./collection-groups.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class CollectionGroupsComponent {
    public get user$(): Observable<UserDocument> {
        return this._authService.user$;
    }

    public get yourCollectionsText(): string {
        return this._languageService.languageResouce.yourCollections;
    }

    public get newCollectionGroupText(): string {
        return this._languageService.languageResouce.newCollectionGroupButton;
    }

    constructor(
        private _authService: AuthService,
        private _modalService: ModalService,
        private _languageService: LanguageService
    ) {}

    public openModal(collectionGroupForm: TemplateRef<any>) {
        this._modalService.open(collectionGroupForm);
    }

    public sortCollectionGroups(collectionGroups: IUserCollectionGroup[]) {
        return collectionGroups.sort((a, b) => {
            const textA = a.name.toUpperCase();
            const textB = b.name.toUpperCase();
            return textA < textB ? -1 : textA > textB ? 1 : 0;
        });
    }
}
