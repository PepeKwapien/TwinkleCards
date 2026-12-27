import { EnvironmentInjector, NgZone } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { doc, Firestore, setDoc } from '@angular/fire/firestore';
import { filter, firstValueFrom, map, skip } from 'rxjs';
import { IUserCollectionGroup } from 'src/app/models/documents/user-collection-group.document';
import { UserDocument } from 'src/app/models/documents/user.document';
import { createOfflineFirestore } from 'src/app/testing/offline-firestore';
import { UserRepositoryService } from './user-repository.service';

describe('UserRepositoryService', () => {
    let firestore: Firestore;
    let destroy: () => Promise<void>;
    let service: UserRepositoryService;

    beforeEach(async () => {
        ({ firestore, destroy } = await createOfflineFirestore());
        service = new UserRepositoryService(firestore, TestBed.inject(EnvironmentInjector));
        const user = new UserDocument('Owner', null, null, new Date(), new Date(), 'First');
        user.collectionGroups = [
            { name: 'First', color: 'pink', collections: [{ id: 'c1', name: 'Deck' }] },
            { name: 'Second', color: 'blue', collections: [] }
        ];
        setDoc(doc(firestore, 'users', 'u1'), { ...user });
        await reload();
    });

    afterEach(async () => {
        service.ngOnDestroy();
        await destroy();
    });

    /** Reads the stored groups through a new listener, ignoring the service's in-memory copy. */
    async function reload(): Promise<IUserCollectionGroup[]> {
        service.ngOnDestroy();
        service.clearUser();
        service.setupUserChanges('u1');
        const user = await firstValueFrom(service.user$.pipe(filter((value): value is UserDocument => value !== undefined)));
        return user.collectionGroups;
    }

    it('delivers changes inside the Angular zone, so that the screen updates', async () => {
        const isInZone = firstValueFrom(service.user$.pipe(skip(1), filter(Boolean), map(() => NgZone.isInAngularZone())));
        await reload();

        expect(await isInZone).toBeTrue();
    });

    it('adds, edits and deletes a group', async () => {
        service.createCollectionGroup('u1', { name: 'Third', color: 'green' });
        let groups = await reload();
        expect(groups.map(({ name }) => name)).toEqual(['First', 'Second', 'Third']);

        service.editCollectionGroup('u1', groups[2], { name: 'Renamed', color: 'yellow' });
        groups = await reload();
        expect(groups[2]).toEqual({ name: 'Renamed', color: 'yellow', collections: [] });

        service.deleteCollectionGroup('u1', groups[2]);
        expect((await reload()).map(({ name }) => name)).toEqual(['First', 'Second']);
    });

    it('adds and deletes a collection reference', async () => {
        service.createCollectionReference('u1', 'Second', 'c2', 'Other');
        const groups = await reload();
        expect(groups[1].collections).toEqual([{ id: 'c2', name: 'Other' }]);

        service.deleteCollectionReference('u1', 'Second', groups[1].collections[0]);
        expect((await reload())[1].collections).toEqual([]);
    });

    it('adds a collection reference once, also when it is repeated with another name and group', async () => {
        service.createCollectionReference('u1', 'First', 'c2', 'Other');
        service.createCollectionReference('u1', 'First', 'c2', 'Other');
        await reload();
        service.createCollectionReference('u1', 'Second', 'c2', 'Renamed');

        const [first, second] = await reload();
        expect(first.collections).toEqual([{ id: 'c1', name: 'Deck' }]);
        expect(second.collections).toEqual([{ id: 'c2', name: 'Renamed' }]);
    });

    it('reports a group that does not exist', async () => {
        await expectAsync(service.createCollectionReference('u1', 'Deleted', 'c2', 'Other')).toBeRejectedWithError();
    });

    it('renames a collection reference in place', async () => {
        service.updateCollectionReference('u1', 'First', 'c1', 'Renamed');
        expect((await reload())[0].collections).toEqual([{ id: 'c1', name: 'Renamed' }]);
    });

    it('moves a renamed collection to another group', async () => {
        service.updateCollectionReference('u1', 'Second', 'c1', 'Renamed');
        const [first, second] = await reload();
        expect(first.collections).toEqual([]);
        expect(second.collections).toEqual([{ id: 'c1', name: 'Renamed' }]);
    });
});
