import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';
import { HomeModule } from 'src/app/modules/home/home.module';
import { createFirebaseFakes } from 'src/app/testing/firebase-fakes';
import { CollectionGroupFormService } from 'src/app/services/collection-group-form/collection-group-form.service';
import { EditCollectionGroupFormComponent } from './edit-collection-group-form.component';

describe('EditCollectionGroupFormComponent', () => {
    it('renders', async () => {
        TestBed.configureTestingModule({
            imports: [HomeModule, NoopAnimationsModule, RouterTestingModule],
            providers: [...createFirebaseFakes().providers]
        });
        const fixture = TestBed.createComponent(EditCollectionGroupFormComponent);
        Object.assign(fixture.componentInstance, { collectionGroup: { name: 'Group', color: 'pink', collections: [{ id: 'c1', name: 'Deck' }] } });
        fixture.detectChanges();
        await fixture.whenStable();

        expect(TestBed.inject(CollectionGroupFormService).formGroup.value).toEqual({ name: 'Group', color: 'pink' });
    });
});
