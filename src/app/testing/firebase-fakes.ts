import { Provider } from '@angular/core';
import { Auth } from '@angular/fire/auth';
import { Firestore, Timestamp } from '@angular/fire/firestore';
import { BehaviorSubject } from 'rxjs';
import { CollectionDocument } from '../models/documents/collection.document';
import { IDefinitionFlashcard } from '../models/documents/flashcards/definition-flashcard.interface';
import { ITranslationFlashcard } from '../models/documents/flashcards/translation-flashcard.interface';
import { UserDocument } from '../models/documents/user.document';
import { CollectionRepositoryService } from '../services/collection-repository/collection-repository.service';
import { UserRepositoryService } from '../services/user-repository/user-repository.service';

export const OWNER_ID = 'owner';

/** Repository fakes with controllable streams, so that no test reaches Firebase. Signed in as OWNER_ID by default. */
export function createFirebaseFakes(userId: string | null = OWNER_ID) {
    const collection$ = new BehaviorSubject<CollectionDocument | undefined>(undefined);
    const user$ = new BehaviorSubject<UserDocument | undefined>(undefined);

    const collectionRepository = jasmine.createSpyObj<CollectionRepositoryService>(
        'CollectionRepositoryService',
        {
            createCollection: Promise.resolve('new-id'),
            setupCollectionChangesListener: undefined,
            stopCollectionChangesListener: undefined,
            readCollection: Promise.resolve(undefined),
            updateCollection: Promise.resolve(),
            deleteCollection: Promise.resolve(),
            createFlashcard: Promise.resolve(),
            createFlashcards: Promise.resolve(),
            updateFlashcard: Promise.resolve(),
            updateFlashcards: Promise.resolve(),
            deleteFlashcard: Promise.resolve(),
            markFlashcard: Promise.resolve(),
            unmarkFlashcard: Promise.resolve(),
            clearAllMarked: Promise.resolve()
        },
        { collection$ }
    );
    const userRepository = jasmine.createSpyObj<UserRepositoryService>(
        'UserRepositoryService',
        {
            readUser: Promise.resolve(undefined),
            readUsername: Promise.resolve('Owner Name'),
            upsertUser: Promise.resolve(),
            updateLastLogin: Promise.resolve(),
            setupUserChanges: undefined,
            clearUser: Promise.resolve(),
            createCollectionGroup: Promise.resolve(),
            editCollectionGroup: Promise.resolve(),
            deleteCollectionGroup: Promise.resolve(),
            createCollectionReference: Promise.resolve(),
            updateCollectionReference: Promise.resolve(),
            deleteCollectionReference: Promise.resolve()
        },
        { user$, userCollectionGroupNames: ['Group'] }
    );

    const currentUser = userId === null ? null : { uid: userId, displayName: 'Owner Name', email: null, photoURL: null };
    const authCallbacks: ((user: unknown) => unknown)[] = [];
    const auth = { currentUser, onAuthStateChanged: (callback: (user: unknown) => unknown) => authCallbacks.push(callback) };

    const providers: Provider[] = [
        { provide: Auth, useValue: auth },
        { provide: Firestore, useValue: {} },
        { provide: CollectionRepositoryService, useValue: collectionRepository },
        { provide: UserRepositoryService, useValue: userRepository }
    ];

    return {
        providers,
        collectionRepository,
        userRepository,
        collection$,
        user$,
        emitAuthState: (user: unknown) => Promise.all(authCallbacks.map((callback) => callback(user)))
    };
}

export function createDefinitionFlashcard(id: string, term = 'term', definition = 'definition'): IDefinitionFlashcard {
    return { id, createdAt: Timestamp.fromMillis(0), term, definition };
}

export function createTranslationFlashcard(id: string, word = 'word', translation = 'translation'): ITranslationFlashcard {
    return {
        id,
        createdAt: Timestamp.fromMillis(0),
        word,
        sentence: 'sentence',
        translation,
        translatedSentence: 'translated sentence'
    };
}
