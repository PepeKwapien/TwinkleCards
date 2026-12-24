// The "demo-" prefix keeps development away from the production project: demo projects exist only in the emulators.
export const environment = {
    useEmulators: true,
    firebaseConfig: {
        apiKey: 'demo-key',
        authDomain: 'localhost',
        projectId: 'demo-twinklecards',
        storageBucket: '',
        messagingSenderId: '',
        appId: 'demo-app'
    }
};
