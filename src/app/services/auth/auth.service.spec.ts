import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { UserDocument } from 'src/app/models/documents/user.document';
import { createFirebaseFakes } from 'src/app/testing/firebase-fakes';
import { AuthService } from './auth.service';

describe('AuthService', () => {
    const user = { uid: 'u1', displayName: 'New User', email: null, photoURL: null };

    function setup() {
        const fakes = createFirebaseFakes(null);
        TestBed.configureTestingModule({ imports: [RouterTestingModule], providers: fakes.providers });
        return { ...fakes, service: TestBed.inject(AuthService) };
    }

    it('creates the user document on first sign-in', async () => {
        const { service, userRepository, emitAuthState } = setup();
        expect(service.isUserAuthenticated).toBeFalse();

        await emitAuthState(user);

        expect(service.userId).toBe('u1');
        expect(userRepository.upsertUser).toHaveBeenCalledOnceWith('u1', jasmine.objectContaining({ displayName: 'New User' }));
        expect(userRepository.setupUserChanges).toHaveBeenCalledOnceWith('u1');
    });

    it('keeps the existing document on later sign-ins', async () => {
        const { userRepository, emitAuthState } = setup();
        userRepository.readUser.and.resolveTo(new UserDocument('New User', null, null, new Date(), new Date()));

        await emitAuthState(user);

        expect(userRepository.upsertUser).not.toHaveBeenCalled();
        expect(userRepository.updateLastLogin).toHaveBeenCalledOnceWith('u1');
    });

    it('clears the user on sign-out', async () => {
        const { service, userRepository, emitAuthState } = setup();
        await emitAuthState(user);
        await emitAuthState(null);

        expect(service.isUserAuthenticated).toBeFalse();
        expect(userRepository.clearUser).toHaveBeenCalled();
    });
});
