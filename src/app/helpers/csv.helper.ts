export type CsvContent = {
    rows: string[][];
    /** Set when a quotation mark is never closed. Rows are counted from 1. The rest of the text is the last value of that row. */
    unclosedQuoteRow?: number;
};

/** Writes rows of values, unchanged, so that parseCsv and spreadsheet programs read them correctly. */
export function writeCsv(rows: string[][], separator: string): string {
    // Other values are easier to read and edit without quotation marks
    const needsQuotes = /[",;\t\r\n]|^\s|\s$/;
    const writeValue = (value: string) => (needsQuotes.test(value) ? `"${value.replace(/"/g, '""')}"` : value);

    return rows.map((row) => row.map(writeValue).join(separator) + '\r\n').join('');
}

/**
 * Splits CSV text into rows of trimmed values. Line breaks must be "\n".
 * Empty lines are kept, so that the position of a row matches its number in a spreadsheet.
 */
export function parseCsv(text: string, separator: string, maxRows = Infinity): CsvContent {
    const rows: string[][] = [];
    let row: string[] = [];
    let value = '';
    let isValueStarted = false;
    let isQuoted = false;

    const endValue = () => {
        row.push(value.trim());
        value = '';
        isValueStarted = false;
    };
    const endRow = () => {
        endValue();
        rows.push(row);
        row = [];
    };

    for (let i = 0; i < text.length; i++) {
        const character = text[i];

        if (isQuoted) {
            if (character !== '"') {
                value += character;
            } else if (text[i + 1] === '"') {
                value += '"';
                i++;
            } else {
                isQuoted = false;
            }
        } else if (character === '"' && !isValueStarted) {
            // A quotation mark inside a value, as in 5" pipe, is ordinary text
            isQuoted = true;
            isValueStarted = true;
        } else if (character === separator) {
            endValue();
        } else if (character === '\n') {
            endRow();

            if (rows.length === maxRows) {
                return { rows };
            }
        } else {
            value += character;
            isValueStarted ||= character.trim() !== '';
        }
    }

    if (isQuoted) {
        endRow();
        return { rows, unclosedQuoteRow: rows.length };
    }

    if (row.length > 0 || value !== '') {
        endRow();
    }

    return { rows };
}
