import { parseCsv, writeCsv } from './csv.helper';

describe('writeCsv', () => {
    it('puts only the values that need it in quotation marks', () => {
        expect(writeCsv([['a b', 'c,d', 'e;f', '"g"', 'h\ni', ' j', ''], ['k']], ';')).toBe(
            'a b;"c,d";"e;f";"""g""";"h\ni";" j";\r\nk\r\n'
        );
    });

    it('is read back as the same values', () => {
        const rows = [['a,b', 'c;d', 'e\tf'], ['"', '""', 'say "hi"'], ['=1+1', 'x\n\ny', "'"]];

        for (const separator of [',', ';', '\t']) {
            expect(parseCsv(writeCsv(rows, separator).replace(/\r\n/g, '\n'), separator).rows).toEqual(rows);
        }
    });
});

describe('parseCsv', () => {
    it('keeps separators, quotation marks and line breaks inside quoted values', () => {
        expect(parseCsv('"a, b","say ""hi""","two\nlines"\nc,d,e', ',').rows).toEqual([
            ['a, b', 'say "hi"', 'two\nlines'],
            ['c', 'd', 'e']
        ]);
    });

    it('splits only on the given separator', () => {
        expect(parseCsv('a,b;c\td', ';').rows).toEqual([['a,b', 'c\td']]);
        expect(parseCsv('a,b;c\td', '\t').rows).toEqual([['a,b;c', 'd']]);
    });

    it('removes spaces around values, also around quotation marks', () => {
        expect(parseCsv('  a  , "b, c" ,"  "', ',').rows).toEqual([['a', 'b, c', '']]);
    });

    it('treats a quotation mark inside a value as text', () => {
        expect(parseCsv('5" pipe,6"', ',').rows).toEqual([['5" pipe', '6"']]);
    });

    it('keeps empty lines and empty values, but adds no row for the last line break', () => {
        expect(parseCsv('a,\n\n,b\n', ',').rows).toEqual([['a', ''], [''], ['', 'b']]);
        expect(parseCsv('', ',').rows).toEqual([]);
    });

    it('reports the row in which an unclosed quotation mark was opened', () => {
        expect(parseCsv('a\n"two\nlines"\n"b\nc\n', ',').unclosedQuoteRow).toBe(3);
        expect(parseCsv('a\n"b"', ',').unclosedQuoteRow).toBeUndefined();
    });

    it('returns the values read before an unclosed quotation mark', () => {
        expect(parseCsv('a,b\nc,"d\ne,f', ',')).toEqual({ rows: [['a', 'b'], ['c', 'd\ne,f']], unclosedQuoteRow: 2 });
    });

    it('stops after the given number of rows', () => {
        expect(parseCsv('a\nb\nc', ',', 1).rows).toEqual([['a']]);
    });
});
