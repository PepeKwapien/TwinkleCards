import { FlashcardImportContent } from '../types/flashcard-import.type';
import { CollectionType } from '../types/collection-type.type';
import { English } from '../language/english';
import { Polish } from '../language/polish';
import { FLASHCARD_COLUMNS, getFlashcardKey, readFlashcards } from './flashcard-import.helper';
import { createDefinitionFlashcard, createTranslationFlashcard } from '../testing/firebase-fakes';

describe('readFlashcards', () => {
    function read(text: string, type: CollectionType): FlashcardImportContent {
        const result = readFlashcards(text, type);

        if ('reason' in result) {
            throw new Error(`Unexpected error: ${JSON.stringify(result)}`);
        }

        return result;
    }

    /** The flashcards without their generated fields. */
    const cards = (text: string, type: CollectionType) =>
        read(text, type).rows.map(({ flashcard: { id, createdAt, ...fields } }) => fields as Record<string, string>);

    const cat = { word: 'kot', sentence: 'To jest kot.', translation: 'cat', translatedSentence: 'This is a cat.' };

    for (const [description, header, row] of [
        ['English names', 'word,sentence,translation,translated sentence', 'kot,To jest kot.,cat,This is a cat.'],
        ['Polish names', 'słowo,zdanie,tłumaczenie,przetłumaczone zdanie', 'kot,To jest kot.,cat,This is a cat.'],
        ['longer and mixed names', 'Słowo,Example sentence,Translation,Przetłumaczone zdanie', 'kot,To jest kot.,cat,This is a cat.'],
        ['another order', 'translatedSentence,translation,przykładowe zdanie,word', 'This is a cat.,cat,To jest kot.,kot'],
        ['another way of writing', 'WORD, example_sentence ,TRANSLATION,Translated-Sentence', 'kot,To jest kot.,cat,This is a cat.']
    ]) {
        it(`reads a translation file with ${description}`, () => {
            expect(cards(`${header}\n${row}`, 'translation')).toEqual([cat]);
        });
    }

    for (const header of ['term,definition', 'Termin,Definicja', 'TERM,definicja']) {
        it(`reads a definition file with the columns ${header}`, () => {
            expect(cards(`${header}\nkot,zwierzę`, 'definition')).toEqual([{ term: 'kot', definition: 'zwierzę' }]);
        });
    }

    for (const [language, texts] of [['English', new English()], ['Polish', new Polish()]] as const) {
        for (const type of ['definition', 'translation'] as const) {
            it(`accepts the ${language} ${type} columns under the names shown to the user`, () => {
                const columns = FLASHCARD_COLUMNS[type];
                const text = [columns.map((column) => texts[column.text]), columns.map(({ field }) => field)].join('\n');

                expect(cards(text, type)).toEqual([Object.fromEntries(columns.map(({ field }) => [field, field]))]);
                expect(read(text, type).ignoredColumns).toEqual([]);
            });
        }
    }

    for (const [separatorName, separator] of [['comma', ','], ['semicolon', ';'], ['tab', '\t']]) {
        for (const [lineEndName, lineEnd] of [['Windows', '\r\n'], ['Unix', '\n']]) {
            it(`reads a ${separatorName} file with ${lineEndName} line endings`, () => {
                const rows = [
                    ['word', 'sentence', 'translation'],
                    ['źdźbło', `"a${separator} ""b""${lineEnd}c"`, '草の葉'],
                    ['kot', '', 'cat']
                ];
                const text = rows.map((row) => row.join(separator)).join(lineEnd) + lineEnd;

                expect(cards(text, 'translation')).toEqual([
                    { word: 'źdźbło', sentence: `a${separator} "b"\nc`, translation: '草の葉', translatedSentence: '' },
                    { word: 'kot', sentence: '', translation: 'cat', translatedSentence: '' }
                ]);
            });
        }
    }

    it('finds the separator when an ignored column contains other separators', () => {
        expect(cards('word;translation;a,b,c,d\nkot;cat;x', 'translation').length).toBe(1);
    });

    for (const [lineEndName, lineEnd] of [['Windows', '\r\n'], ['Unix', '\n']]) {
        it(`replaces ${lineEndName} line breaks with a space only in the fields that have one line in the flashcard form`, () => {
            const value = `"two${lineEnd}lines, ${lineEnd}${lineEnd} three"`;
            const oneLine = 'two lines, three';
            const allLines = 'two\nlines, \n\n three';

            expect(cards(`term,definition\n${value},${value}`, 'definition')).toEqual([{ term: oneLine, definition: allLines }]);
            expect(
                cards(`word,sentence,translation,translated sentence\n${value},${value},${value},${value}`, 'translation')
            ).toEqual([{ word: oneLine, sentence: allLines, translation: oneLine, translatedSentence: allLines }]);
        });
    }

    it('treats rows that differ only in a replaced line break as repeated', () => {
        expect(read('word,translation\n"two\nlines",a\ntwo lines,"a"', 'translation').repeatedRows).toBe(1);
        expect(read('term,definition\n"two\nlines",a\ntwo lines,"a"', 'definition').repeatedRows).toBe(1);
    });

    it('stores missing sentences as empty text, like the flashcard form', () => {
        expect(cards('word,translation\nkot,cat', 'translation')).toEqual([
            { word: 'kot', sentence: '', translation: 'cat', translatedSentence: '' }
        ]);
    });

    it('gives every flashcard its own id', () => {
        const ids = read('term,definition\na,1\nb,2', 'definition').rows.map(({ flashcard }) => flashcard.id);
        expect(new Set(ids).size).toBe(2);
    });

    it('names the columns it ignores', () => {
        const result = read(',word,sentance,translation,notes,\n1,kot,x,cat,y', 'translation');

        expect(result.ignoredColumns).toEqual(['""', 'sentance', 'notes']);
        expect(result.rows.length).toBe(1);
    });

    for (const [type, front, back] of [
        ['translation', 'word', 'translation'],
        ['definition', 'term', 'definition']
    ] as const) {
        it(`lists ${type} rows with missing values by their number in a spreadsheet`, () => {
            const text = `${front},${back}\n"a\na",1\n\n,2\n ,, \nc,\n,\nd,4\ne,5`;
            const result = read(text, type);

            expect(result.rows.length).toBe(3);
            expect(result.rowErrors).toEqual([
                { row: 4, reason: 'missingValue', column: front },
                { row: 6, reason: 'missingValue', column: back }
            ]);
        });
    }

    it('lists a short row and every column it lacks', () => {
        expect(read('sentence,word,translation\nkot\n,kot,cat', 'translation').rowErrors).toEqual([
            { row: 2, reason: 'missingValue', column: 'word, translation' }
        ]);
    });

    it('does not import a row with more values than columns, unless they are empty', () => {
        const result = read('word,translation,\nzamek,castle, lock\nkot,cat,,', 'translation');

        expect(result.rowErrors).toEqual([{ row: 2, reason: 'tooManyValues' }]);
        expect(result.rows.length).toBe(1);
    });

    it('keeps the first of repeated rows and counts the others', () => {
        const text = 'word,translation,sentence\nzamek,castle,first\nzamek,lock,\nzamek, castle ,second\nZamek,castle,';
        const result = read(text, 'translation');

        expect(cards(text, 'translation').map(({ word, translation, sentence }) => [word, translation, sentence])).toEqual([
            ['zamek', 'castle', 'first'],
            ['zamek', 'lock', ''],
            ['Zamek', 'castle', '']
        ]);
        expect(result.repeatedRows).toBe(1);
    });

    for (const [description, type, text, error] of [
        ['a missing column', 'translation', 'word,sentence\nkot,x', { reason: 'missingColumns', columns: ['translationFlashcardTranslation'] }],
        [
            'a definition file for a translation collection',
            'translation',
            'term,definition\nkot,x',
            { reason: 'missingColumns', columns: ['translationFlashcardWord', 'translationFlashcardTranslation'] }
        ],
        [
            'a translation file for a definition collection',
            'definition',
            'word,translation\nkot,x',
            { reason: 'missingColumns', columns: ['definitionFlashcardTerm', 'definitionFlashcardDefinition'] }
        ],
        ['a repeated column', 'definition', 'term,definition,term\na,b,c', { reason: 'repeatedColumn', name: 'term' }],
        ['a column in both languages', 'definition', 'term,definition,Termin\na,b,c', { reason: 'repeatedColumn', name: 'term, Termin' }],
        ['a repeated unknown column', 'definition', 'term,definition,x,X\na,b,c,d', { reason: 'repeatedColumn', name: 'x, X' }],
        ['an empty file', 'definition', '', { reason: 'noRows' }],
        ['only empty lines', 'definition', '\n , \n', { reason: 'noRows' }],
        ['no rows after the header', 'definition', 'term,definition\n\n,\n', { reason: 'noRows' }],
        ['an unclosed quotation mark', 'definition', 'term,definition\na,b\nc,"d\ne,f', { reason: 'unclosedQuote', row: 3 }],
        ['an unclosed quotation mark in a comma header', 'definition', 'term,"definition\na,b', { reason: 'unclosedQuote', row: 1 }],
        ['an unclosed quotation mark in a semicolon header', 'definition', 'term;"definition\na;b', { reason: 'unclosedQuote', row: 1 }],
        ['an unclosed quotation mark in a tab header', 'translation', 'word\t"translation\na\tb', { reason: 'unclosedQuote', row: 1 }],
        ['an unclosed quotation mark at the very start', 'translation', '"word;translation\na;b', { reason: 'unclosedQuote', row: 1 }]
    ] as const) {
        it(`refuses ${description}`, () => {
            expect(readFlashcards(text, type) as unknown).toEqual(error);
        });
    }
});

describe('getFlashcardKey', () => {
    it('compares both sides, but not the sentences', () => {
        const flashcard = createTranslationFlashcard('1', 'zamek', 'castle');

        expect(getFlashcardKey({ ...flashcard, id: '2', sentence: 'other' } as never, 'translation')).toBe(
            getFlashcardKey(flashcard, 'translation')
        );
        expect(getFlashcardKey(createTranslationFlashcard('1', 'zamek', 'lock'), 'translation')).not.toBe(
            getFlashcardKey(flashcard, 'translation')
        );
        expect(getFlashcardKey(createDefinitionFlashcard('1', 'a', 'b'), 'definition')).not.toBe(
            getFlashcardKey(createDefinitionFlashcard('1', 'b', 'a'), 'definition')
        );
    });
});
