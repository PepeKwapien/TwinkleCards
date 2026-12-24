import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';
import { SharedModule } from 'src/app/modules/shared/shared.module';
import { createFirebaseFakes } from 'src/app/testing/firebase-fakes';
import { LoaderComponent } from './loader.component';

describe('LoaderComponent', () => {
    it('renders', async () => {
        TestBed.configureTestingModule({
            imports: [SharedModule, NoopAnimationsModule, RouterTestingModule],
            providers: [...createFirebaseFakes().providers]
        });
        const fixture = TestBed.createComponent(LoaderComponent);
        fixture.detectChanges();
        await fixture.whenStable();

        expect(fixture.nativeElement.querySelector('.loader')).not.toBeNull();
    });
});
