import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { createFirebaseFakes, OWNER_ID } from 'src/app/testing/firebase-fakes';
import { UserIdInterceptorService } from './user-id-interceptor.service';

describe('UserIdInterceptorService', () => {
    it("adds the signed-in user's id", async () => {
        const { providers, userRepository } = createFirebaseFakes();
        TestBed.configureTestingModule({ imports: [RouterTestingModule], providers });

        await TestBed.inject(UserIdInterceptorService).createCollectionGroup({ name: 'Group', color: 'pink' });

        expect(userRepository.createCollectionGroup).toHaveBeenCalledOnceWith(OWNER_ID, { name: 'Group', color: 'pink' });
    });
});
