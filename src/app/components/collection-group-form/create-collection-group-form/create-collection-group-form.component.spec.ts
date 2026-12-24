import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';
import { HomeModule } from 'src/app/modules/home/home.module';
import { createFirebaseFakes } from 'src/app/testing/firebase-fakes';
import { CreateCollectionGroupFormComponent } from './create-collection-group-form.component';

describe('CreateCollectionGroupFormComponent', () => {
    it('renders', async () => {
        TestBed.configureTestingModule({
            imports: [HomeModule, NoopAnimationsModule, RouterTestingModule],
            providers: [...createFirebaseFakes().providers]
        });
        const fixture = TestBed.createComponent(CreateCollectionGroupFormComponent);
        fixture.detectChanges();
        await fixture.whenStable();

        expect(fixture.nativeElement.querySelector('app-collection-group-form-body form')).not.toBeNull();
    });
});
