import { EnvironmentInjector, Injectable, OnDestroy, runInInjectionContext } from '@angular/core';
import {
    Firestore,
    Unsubscribe,
    arrayRemove,
    arrayUnion,
    doc,
    getDoc,
    onSnapshot,
    setDoc,
    updateDoc
} from '@angular/fire/firestore';
import { BehaviorSubject, Observable } from 'rxjs';
import { ICollectionReference } from 'src/app/models/documents/collection-reference.document';
import { IUserCollectionGroup } from 'src/app/models/documents/user-collection-group.document';
import { UserDocument } from 'src/app/models/documents/user.document';
import { CollectionGroupProperties } from 'src/app/types/collection-group-properties.type';

@Injectable({
    providedIn: 'root'
})
export class UserRepositoryService implements OnDestroy {
    private _collectionName = 'users';
    private _userSubject: BehaviorSubject<UserDocument | undefined>;
    private _userChangesUnsubscribe: Unsubscribe | undefined;

    public get user$(): Observable<UserDocument | undefined> {
        return this._userSubject;
    }

    public get userCollectionGroupNames(): string[] {
        return this._userSubject.value
            ? this._userSubject.value.collectionGroups.map((collectionGroup) => collectionGroup.name)
            : [];
    }

    constructor(private _firestore: Firestore, private _injector: EnvironmentInjector) {
        this._userSubject = new BehaviorSubject<UserDocument | undefined>(undefined);
    }

    ngOnDestroy(): void {
        if (this._userChangesUnsubscribe !== undefined) {
            this._userChangesUnsubscribe();
        }
    }

    public async readUser(userId: string): Promise<UserDocument | undefined> {
        const document = await runInInjectionContext(this._injector, () =>
            getDoc(doc(this._firestore, this._collectionName, userId))
        );

        return document.data() as UserDocument | undefined;
    }

    public async readUsername(userId: string): Promise<string | null | undefined> {
        return (await this.readUser(userId))?.displayName;
    }

    public async upsertUser(userId: string, user: UserDocument) {
        return await setDoc(doc(this._firestore, this._collectionName, userId), { ...user });
    }

    public async updateLastLogin(userId: string): Promise<void> {
        await updateDoc(doc(this._firestore, this._collectionName, userId), { lastLogin: new Date() });
    }

    public setupUserChanges(userId: string): void {
        // Without the injection context, changes can arrive outside the Angular zone and the screen does not update
        this._userChangesUnsubscribe = runInInjectionContext(this._injector, () =>
            onSnapshot(doc(this._firestore, this._collectionName, userId), (document) =>
                this._userSubject.next(document.data() as UserDocument)
            )
        );
    }

    public async clearUser(): Promise<void> {
        this._userSubject.next(undefined);
    }

    public async createCollectionGroup(userId: string, collectionGroupProperties: CollectionGroupProperties): Promise<void> {
        const newCollectionGroup: IUserCollectionGroup = {
            name: collectionGroupProperties.name,
            color: collectionGroupProperties.color,
            collections: [] as ICollectionReference[]
        };

        await updateDoc(doc(this._firestore, this._collectionName, userId), {
            collectionGroups: arrayUnion(newCollectionGroup)
        });
    }

    public async editCollectionGroup(
        userId: string,
        collectionGroup: IUserCollectionGroup,
        collectionGroupProperties: CollectionGroupProperties
    ): Promise<void> {
        const userCollectionGroups = (this._userSubject.value as UserDocument).collectionGroups;
        const matchingCollectionGroup = userCollectionGroups.find(
            (group) => JSON.stringify(group) === JSON.stringify(collectionGroup)
        );

        if (!matchingCollectionGroup) {
            return;
        }

        matchingCollectionGroup.name = collectionGroupProperties.name;
        matchingCollectionGroup.color = collectionGroupProperties.color;

        await updateDoc(doc(this._firestore, this._collectionName, userId), {
            collectionGroups: userCollectionGroups
        });
    }

    public async deleteCollectionGroup(userId: string, collectionGroup: IUserCollectionGroup): Promise<void> {
        await updateDoc(doc(this._firestore, this._collectionName, userId), {
            collectionGroups: arrayRemove({ ...collectionGroup })
        });
    }

    public async createCollectionReference(
        userId: string,
        collectionGroupName: string,
        collectionId: string,
        collectionName: string
    ) {
        const userCollectionGroups = (this._userSubject.value as UserDocument).collectionGroups;
        const matchingCollectionGroup = userCollectionGroups.find((group) => group.name == collectionGroupName);

        if (!matchingCollectionGroup) {
            // Without a reference nobody could find the collection
            throw new Error('The group of the new collection does not exist');
        }

        // The groups in memory stay as they are and an earlier reference is replaced, so that this can be repeated after a failure
        await updateDoc(doc(this._firestore, this._collectionName, userId), {
            collectionGroups: userCollectionGroups.map((group) => {
                const collections = group.collections.filter(({ id }) => id !== collectionId);
                return {
                    ...group,
                    collections:
                        group === matchingCollectionGroup ? [...collections, { name: collectionName, id: collectionId }] : collections
                };
            })
        });
    }

    public async updateCollectionReference(
        userId: string,
        newCollectionGroupName: string,
        collectionId: string,
        newCollectionName: string
    ) {
        let changesWereMade = false;

        const userCollectionGroups = (this._userSubject.value as UserDocument).collectionGroups;
        let currentCollectionGroup: IUserCollectionGroup | undefined,
            newCollectionGroup: IUserCollectionGroup | undefined = undefined;
        let currentCollectionReference: ICollectionReference;
        let indexOfCollectionReference: number;

        for (const collectionGroup of userCollectionGroups) {
            if (!currentCollectionGroup) {
                indexOfCollectionReference = collectionGroup.collections.findIndex(
                    (collectionReference) => collectionReference.id === collectionId
                );

                if (indexOfCollectionReference !== -1) {
                    currentCollectionGroup = collectionGroup;
                    currentCollectionReference = collectionGroup.collections[indexOfCollectionReference];
                }
            }

            if (!newCollectionGroup && collectionGroup.name === newCollectionGroupName) {
                newCollectionGroup = collectionGroup;
            }

            if (currentCollectionGroup && newCollectionGroup) {
                break;
            }
        }

        if (!currentCollectionGroup || !newCollectionGroup) {
            return;
        }

        if (currentCollectionGroup !== newCollectionGroup) {
            currentCollectionGroup.collections.splice(indexOfCollectionReference!, 1);
            const newCollectionReference: ICollectionReference = { id: collectionId, name: newCollectionName };
            newCollectionGroup.collections.push({ ...newCollectionReference });

            indexOfCollectionReference = newCollectionGroup.collections.length - 1;
            currentCollectionReference = newCollectionReference;
            currentCollectionGroup = newCollectionGroup;
            changesWereMade = true;
        }

        if (currentCollectionReference!.name !== newCollectionName) {
            currentCollectionGroup.collections[indexOfCollectionReference!].name = newCollectionName;
            changesWereMade = true;
        }

        if (!changesWereMade) {
            return;
        }

        await updateDoc(doc(this._firestore, this._collectionName, userId), { collectionGroups: userCollectionGroups });
    }

    public async deleteCollectionReference(
        userId: string,
        collectionGroupName: string,
        collectionReference: ICollectionReference
    ) {
        const userCollectionGroups = (this._userSubject.value as UserDocument).collectionGroups;
        const matchingCollectionGroup = userCollectionGroups.find((group) => group.name == collectionGroupName);

        if (!matchingCollectionGroup) {
            return;
        }

        const index = matchingCollectionGroup.collections.indexOf(collectionReference);
        if (index > -1) {
            matchingCollectionGroup.collections.splice(index, 1);

            await updateDoc(doc(this._firestore, this._collectionName, userId), {
                collectionGroups: userCollectionGroups
            });
        }
    }
}
