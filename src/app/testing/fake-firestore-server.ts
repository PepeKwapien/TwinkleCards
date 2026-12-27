import { Timestamp } from '@angular/fire/firestore';

/**
 * Answers transactions of a client from createOfflineFirestore() in place of the server. It holds one document.
 * Transactions go straight to the server, also when the client is offline, so without this a test would reach it.
 */
export class FakeFirestoreServer {
    /** Successful writes to the document. */
    public writeCount = 0;
    /** All requests, including those that failed. */
    public requestCount = 0;
    /** The number of requests that will fail as if there were no connection. */
    public offlineRequests = 0;
    /** Set it to refuse every write. */
    public isWriteRefused = false;
    /** Runs once, after the document is read and before the answer arrives. */
    public afterRead: (() => void) | undefined;

    private _fields: unknown;
    private _version = 1;

    constructor(document: object) {
        this.change(document);
        const server = this;
        spyOn(window, 'XMLHttpRequest').and.callFake(function () {
            return server._createRequest() as XMLHttpRequest;
        } as never);

        // Repeated attempts wait for up to several seconds. Longer times are limits for an answer.
        const setTimeout = window.setTimeout;
        spyOn(window, 'setTimeout').and.callFake(((handler: () => void, delay = 0) =>
            setTimeout(handler, delay < 10_000 ? 0 : delay)) as never);
    }

    /** Changes the document as another device would. */
    public change(document: object): void {
        this._fields = encodeFields(document);
        this._version++;
    }

    public expectDocument(document: object): void {
        expect(this._fields).toEqual(encodeFields(document));
    }

    private _createRequest() {
        const request = {
            url: '',
            readyState: 0,
            status: 0,
            responseText: '',
            onreadystatechange: () => {},
            open: (_: string, url: string) => (request.url = url),
            setRequestHeader: () => {},
            abort: () => {},
            send: (body: string) => {
                queueMicrotask(() => {
                    const answer = this._answer(request.url, JSON.parse(body));
                    Object.assign(request, answer && { status: answer.status, responseText: JSON.stringify(answer.body) });
                    request.readyState = 4;
                    request.onreadystatechange();
                });
            }
        };

        return request as unknown;
    }

    private _answer(url: string, body: any): { status: number; body: unknown } | undefined {
        this.requestCount++;

        if (this.offlineRequests > 0) {
            this.offlineRequests--;
            return undefined;
        }

        const updateTime = `2026-01-01T00:00:00.${String(this._version).padStart(9, '0')}Z`;

        if (url.includes(':batchGet')) {
            const found = { name: body.documents[0], fields: this._fields, createTime: updateTime, updateTime };
            this.afterRead?.();
            this.afterRead = undefined;
            return { status: 200, body: [{ found, readTime: updateTime }] };
        }

        if (this.isWriteRefused) {
            return { status: 403, body: { error: { status: 'PERMISSION_DENIED', message: 'refused' } } };
        }

        const [write, ...otherWrites] = body.writes;
        expect(otherWrites).toEqual([]);

        if (write.currentDocument.updateTime !== updateTime) {
            return { status: 409, body: { error: { status: 'ABORTED', message: 'changed since it was read' } } };
        }

        this._fields = { ...(this._fields as object), ...write.update.fields };
        this._version++;
        this.writeCount++;
        return { status: 200, body: { writeResults: [{ updateTime }], commitTime: updateTime } };
    }
}

function encodeFields(value: object): object {
    return Object.fromEntries(Object.entries(value).map(([name, item]) => [name, encodeValue(item)]));
}

/** The form in which values travel to and from the server. */
function encodeValue(value: unknown): object {
    if (typeof value === 'string') {
        return { stringValue: value };
    }

    if (typeof value === 'boolean') {
        return { booleanValue: value };
    }

    if (value instanceof Date || value instanceof Timestamp) {
        const date = value instanceof Date ? value : value.toDate();
        return { timestampValue: date.toISOString().replace('Z', '000000Z') };
    }

    return Array.isArray(value)
        ? { arrayValue: { values: value.map(encodeValue) } }
        : { mapValue: { fields: encodeFields(value as object) } };
}
