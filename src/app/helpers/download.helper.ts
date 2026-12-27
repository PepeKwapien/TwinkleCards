/** Saves text as a file on the user's device. The byte order mark tells Excel that it is UTF-8. */
export function downloadText(fileName: string, text: string): void {
    const url = URL.createObjectURL(new Blob(['\uFEFF', text], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    // The browser needs the address a moment longer to start the download
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
