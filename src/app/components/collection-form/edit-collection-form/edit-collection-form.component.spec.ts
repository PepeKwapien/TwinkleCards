import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';
import { CollectionDocument } from 'src/app/models/documents/collection.document';
import { HomeModule } from 'src/app/modules/home/home.module';
import { CollectionFormService } from 'src/app/services/collection-form/collection-form.service';
import { ModalService } from 'src/app/services/modal/modal.service';
import { createFirebaseFakes, OWNER_ID } from 'src/app/testing/firebase-fakes';
import { EditCollectionFormComponent } from './edit-collection-form.component';

describe('EditCollectionFormComponent', () => {
    async function render(document: CollectionDocument | undefined) {
        const fakes = createFirebaseFakes();
        fakes.collectionRepository.readCollection.and.resolveTo(document);
        TestBed.configureTestingModule({
            imports: [HomeModule, NoopAnimationsModule, RouterTestingModule],
            providers: fakes.providers
        });
        const close = spyOn(TestBed.inject(ModalService), 'close');
        const fixture = TestBed.createComponent(EditCollectionFormComponent);
        fixture.componentInstance.collectionReference = { id: 'c1', name: 'Deck' };
        fixture.componentInstance.collectionGroup = { name: 'Group', color: 'pink', collections: [] };
        fixture.detectChanges();
        await fixture.whenStable();
        return close;
    }

    it('fills the form from the stored collection', async () => {
        await render(new CollectionDocument('Deck', OWNER_ID, true, 'translation', 'About'));

        expect(TestBed.inject(CollectionFormService).formGroup.value).toEqual({
            name: 'Deck',
            description: 'About',
            isPublic: true,
            type: 'translation',
            group: 'Group'
        });
    });

    it('closes the modal when the collection no longer exists', async () => {
        expect(await render(undefined)).toHaveBeenCalled();
    });
});
