// Tests firestore.rules against the Firestore emulator. Run it with: npm run test:rules
const host = process.env.FIRESTORE_EMULATOR_HOST;
const project = process.env.GCLOUD_PROJECT;
if (!host || !project?.startsWith('demo-')) {
    console.error('Run this through "npm run test:rules", which starts the emulator.');
    process.exit(2);
}

const base = `http://${host}/v1/projects/${project}/databases/(default)/documents`;
const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');

// The emulator accepts unsigned tokens. "owner" bypasses the rules and is used for setup.
function authHeader(user) {
    if (!user) return {};
    if (user === 'admin') return { Authorization: 'Bearer owner' };
    const now = Math.floor(Date.now() / 1000);
    const claims = { sub: user, user_id: user, aud: project, iss: `https://securetoken.google.com/${project}`, iat: now, exp: now + 3600 };
    return { Authorization: `Bearer ${encode({ alg: 'none', typ: 'JWT' })}.${encode(claims)}.` };
}

async function request(user, method, path, data) {
    const fields = data && Object.fromEntries(Object.entries(data).map(([key, value]) => [key, { stringValue: value }]));
    const response = await fetch(`${base}/${path}`, {
        method,
        headers: { 'Content-Type': 'application/json', ...authHeader(user) },
        body: fields && JSON.stringify({ fields })
    });
    await response.text();
    return response.status;
}

const aliceDeck = { ownerId: 'alice', name: 'deck' };
const cases = [
    ['visitor opens a collection by link', true, null, 'GET', 'collections/deck'],
    ['visitor lists collections', false, null, 'GET', 'collections'],
    ['visitor creates a collection', false, null, 'POST', 'collections', aliceDeck],
    ['user creates their own collection', true, 'alice', 'POST', 'collections', aliceDeck],
    ['user creates a collection for someone else', false, 'bob', 'POST', 'collections', aliceDeck],
    ['owner updates their collection', true, 'alice', 'PATCH', 'collections/deck', { ...aliceDeck, name: 'new' }],
    ['owner gives their collection away', false, 'alice', 'PATCH', 'collections/deck', { ...aliceDeck, ownerId: 'bob' }],
    ['other user takes over a collection', false, 'bob', 'PATCH', 'collections/deck', { ...aliceDeck, ownerId: 'bob' }],
    ['other user edits a collection', false, 'bob', 'PATCH', 'collections/deck', { ...aliceDeck, name: 'new' }],
    ['visitor updates a collection', false, null, 'PATCH', 'collections/deck', aliceDeck],
    ['other user deletes a collection', false, 'bob', 'DELETE', 'collections/deck'],
    ['owner deletes their collection', true, 'alice', 'DELETE', 'collections/deck'],
    ['visitor reads a collection author', true, null, 'GET', 'users/alice'],
    ['visitor lists users', false, null, 'GET', 'users'],
    ['signed-in user lists users', false, 'bob', 'GET', 'users'],
    ['user updates their own document', true, 'alice', 'PATCH', 'users/alice', { displayName: 'A' }],
    ['user creates their own document', true, 'carol', 'PATCH', 'users/carol', { displayName: 'C' }],
    ['other user updates a user document', false, 'bob', 'PATCH', 'users/alice', { displayName: 'B' }]
];

let failures = 0;
for (const [name, allowed, ...call] of cases) {
    const setup = [
        await request('admin', 'PATCH', 'collections/deck', aliceDeck),
        await request('admin', 'PATCH', 'users/alice', { displayName: 'Alice' })
    ];
    if (setup.some((status) => status !== 200)) throw new Error(`Setup failed: ${setup}`);

    const status = await request(...call);
    const ok = status === (allowed ? 200 : 403);
    if (!ok) failures++;
    console.log(`${ok ? 'PASS' : 'FAIL'} ${name}: expected ${allowed ? 'allowed' : 'denied'}, got ${status}`);
}
console.log(`${cases.length - failures} of ${cases.length} passed`);
process.exitCode = failures ? 1 : 0;
