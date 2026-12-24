import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { SharedModule } from 'src/app/modules/shared/shared.module';
import { createFirebaseFakes } from 'src/app/testing/firebase-fakes';
import { AuthComponent } from './auth.component';

describe('AuthComponent', () => {
    it('offers sign-in to visitors, then shows the user menu after sign-in', async () => {
        const fakes = createFirebaseFakes(null);
        TestBed.configureTestingModule({
            declarations: [AuthComponent],
            imports: [SharedModule, RouterTestingModule],
            providers: fakes.providers
        });
        const fixture = TestBed.createComponent(AuthComponent);
        const element: HTMLElement = fixture.nativeElement;
        fixture.detectChanges();
        expect(element.querySelector('.login-button')).not.toBeNull();

        await fakes.emitAuthState({ uid: 'owner', displayName: 'Owner Name' });
        fixture.detectChanges();
        expect(element.querySelector('.login-button')).toBeNull();
        expect(element.querySelector('app-dropdown-menu')?.textContent).toContain('Owner Name');
    });
});
