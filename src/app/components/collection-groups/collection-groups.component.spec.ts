import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';
import { UserDocument } from 'src/app/models/documents/user.document';
import { HomeModule } from 'src/app/modules/home/home.module';
import { createFirebaseFakes } from 'src/app/testing/firebase-fakes';
import { CollectionGroupsComponent } from './collection-groups.component';

describe('CollectionGroupsComponent', () => {
    it('shows a loader, then the groups in alphabetical order', () => {
        const fakes = createFirebaseFakes();
        TestBed.configureTestingModule({
            imports: [HomeModule, NoopAnimationsModule, RouterTestingModule],
            providers: fakes.providers
        });
        const fixture = TestBed.createComponent(CollectionGroupsComponent);
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('app-loader')).not.toBeNull();

        const user = new UserDocument('Owner', null, null, new Date(), new Date(), 'beta');
        user.collectionGroups.push({ name: 'Alpha', color: 'blue', collections: [] });
        fakes.user$.next(user);
        fixture.detectChanges();

        const names = Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('app-collection-group h1'));
        expect(names.map((name) => name.textContent?.trim())).toEqual(['Alpha', 'beta']);
    });
});
