import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { SharedModule } from 'src/app/modules/shared/shared.module';
import { createFirebaseFakes } from 'src/app/testing/firebase-fakes';
import { UserLoadingGuardComponent } from './user-loading-guard.component';

describe('UserLoadingGuardComponent', () => {
    it('shows a loader until the sign-in state is known, then sends users home', async () => {
        const fakes = createFirebaseFakes(null);
        TestBed.configureTestingModule({
            declarations: [UserLoadingGuardComponent],
            imports: [SharedModule, RouterTestingModule],
            providers: fakes.providers
        });
        const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
        const fixture = TestBed.createComponent(UserLoadingGuardComponent);
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('app-loader')).not.toBeNull();

        await fakes.emitAuthState({ uid: 'owner', displayName: 'Owner' });
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('app-loader')).toBeNull();
        expect(navigate).toHaveBeenCalledWith(['home']);
    });
});
