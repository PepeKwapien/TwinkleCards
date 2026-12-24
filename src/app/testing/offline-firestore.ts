import { TestBed } from '@angular/core/testing';
import { deleteApp, FirebaseApp, initializeApp, provideFirebaseApp } from '@angular/fire/app';
import { disableNetwork, Firestore, getFirestore, provideFirestore } from '@angular/fire/firestore';

/**
 * A real Firestore client that never connects. Writes show up in listeners at once,
 * but their promises never resolve, so do not await them.
 */
export async function createOfflineFirestore(): Promise<{ firestore: Firestore; destroy: () => Promise<void> }> {
    TestBed.configureTestingModule({
        providers: [
            provideFirebaseApp(() =>
                initializeApp({ projectId: 'demo-twinklecards', apiKey: 'demo-key', appId: 'demo-app' })
            ),
            provideFirestore(() => getFirestore())
        ]
    });
    const app = TestBed.inject(FirebaseApp);
    const firestore = TestBed.inject(Firestore);
    await disableNetwork(firestore);
    return { firestore, destroy: () => deleteApp(app) };
}
