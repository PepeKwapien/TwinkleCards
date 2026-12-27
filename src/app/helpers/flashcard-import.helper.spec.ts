import { IBaseFlashcard } from '../models/documents/flashcards/base-flashcard.interface';
import { CollectionType } from '../types/collection-type.type';
import { English } from '../language/english';
import { Polish } from '../language/polish';
import { compareWithFlashcards, FLASHCARD_COLUMNS, getFlashcardKey, readFlashcards } from './flashcard-import.helper';
import { createDefinitionFlashcard, createTranslationFlashcard } from '../testing/firebase-fakes';

describe('readFlashcards', () => {
    /** What the file adds to a new collection. */
    function read(text: string, type: CollectionType) {
        const result = readFlashcards(text, type);

        if ('reason' in result) {
            throw new Error(`Unexpected error: ${JSON.stringify(result)}`);
        }

        const { newRows, duplicateCount, rowErrors, ignoredColumns } = compareWithFlashcards(result, [], type);
        return { rows: newRows, repeatedRows: duplicateCount, rowErrors, ignoredColumns };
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

    it('uses the id column only for a collection that already exists', () => {
        const text = 'ID,term,definition\n1,a,b\n1,c,d';

        expect(read(text, 'definition')).toEqual(jasmine.objectContaining({ ignoredColumns: ['ID'], rowErrors: [] }));
        expect(read(text, 'definition').rows.map(({ flashcard }) => flashcard.id)).not.toContain('1');
        expect(readFlashcards(text, 'definition', true)).toEqual(
            jasmine.objectContaining({ ignoredColumns: [], rowErrors: [{ row: 3, reason: 'repeatedId', firstRow: 2 }] }) as never
        );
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

describe('compareWithFlashcards', () => {
    /** The result in short: new cards by their fields, updates by the id of the card. */
    function compare(text: string, flashcards: IBaseFlashcard[], type: CollectionType) {
        const content = readFlashcards(text, type, true);

        if ('reason' in content) {
            throw new Error(`Unexpected error: ${JSON.stringify(content)}`);
        }

        const { newRows, updates, unchangedCount, duplicateCount, rowErrors } = compareWithFlashcards(content, flashcards, type);
        return {
            added: newRows.map(({ flashcard: { id, createdAt, ...fields } }) => Object.values(fields)),
            updated: Object.fromEntries(
                updates.map(({ flashcard, changes }) => [flashcard.id, changes.map(({ field, before, after }) => [field, before, after])])
            ),
            unchanged: unchangedCount,
            duplicates: duplicateCount,
            errors: rowErrors
        };
    }

    const nothing = { added: [], updated: {}, unchanged: 0, duplicates: 0, errors: [] };
    const cat = { ...createTranslationFlashcard('a', 'kot', 'cat'), sentence: undefined, translatedSentence: '' };
    const dog = createTranslationFlashcard('b', 'pies', 'dog');
    const term = createDefinitionFlashcard('a', 'kot', 'zwierzę');
    const createdAt = (seconds: number) => ({ createdAt: new Date(seconds * 1000) });

    it('adds sentences to the cards with the same ids', () => {
        const text = 'id,word,sentence,translation,translated sentence\na,kot,To kot.,cat,A cat.\nb,pies,sentence,dog,translated sentence';

        expect(compare(text, [cat, dog], 'translation')).toEqual({
            ...nothing,
            updated: { a: [['sentence', '', 'To kot.'], ['translatedSentence', '', 'A cat.']] },
            unchanged: 1
        });
    });

    it('corrects the front and back of the card with the same id', () => {
        expect(compare('id,word,translation\na,kotek,kitten', [cat], 'translation')).toEqual({
            ...nothing,
            updated: { a: [['word', 'kot', 'kotek'], ['translation', 'cat', 'kitten']] }
        });
        expect(compare('ID;Termin;Definicja\na;kotek;ssak', [term], 'definition')).toEqual({
            ...nothing,
            updated: { a: [['term', 'kot', 'kotek'], ['definition', 'zwierzę', 'ssak']] }
        });
    });

    for (const [description, text] of [
        ['without the id column', 'word,translation,sentence\nkot,cat,To kot.'],
        ['with an empty id', 'id,word,translation,sentence\n,kot,cat,To kot.'],
        ['with a changed id', 'id,word,translation,sentence\nA,kot,cat,To kot.']
    ]) {
        it(`matches a row ${description} by its front and back`, () => {
            expect(compare(text, [cat], 'translation')).toEqual({ ...nothing, updated: { a: [['sentence', '', 'To kot.']] } });
        });
    }

    it('finds nothing to change in a definition card with the same front and back', () => {
        expect(compare('term,definition\nkot,zwierzę', [term], 'definition')).toEqual({ ...nothing, unchanged: 1 });
    });

    it('erases nothing when a cell is empty or a column is missing', () => {
        expect(compare('id,word,translation,sentence,translated sentence\nb,pies,dog,,', [dog], 'translation')).toEqual({
            ...nothing,
            unchanged: 1
        });
        expect(compare('id,word,translation\nb,pies,hound', [dog], 'translation')).toEqual({
            ...nothing,
            updated: { b: [['translation', 'dog', 'hound']] }
        });
    });

    it('gives the same result when the rows and columns are in another order', () => {
        const text = 'id,word,translation,sentence\na,kot,cat,A\n,pies,dog,B\n,koń,horse,C\n,kot,cat,D';
        const reordered = 'sentence,translation,id,word\nD,cat,,kot\nC,horse,,koń\nB,dog,,pies\nA,cat,a,kot';
        const expected = {
            added: [['koń', 'C', 'horse', '']],
            updated: { a: [['sentence', '', 'A']], b: [['sentence', 'sentence', 'B']] },
            unchanged: 0,
            duplicates: 1,
            errors: []
        };

        expect(compare(text, [cat, dog], 'translation')).toEqual(expected);
        expect(compare(reordered, [cat, dog], 'translation')).toEqual(expected);
    });

    it('matches each of several cards with the same front and back once, starting from the oldest', () => {
        const [newer, older] = [{ ...cat, ...createdAt(2), id: 'newer' }, { ...cat, ...createdAt(1), id: 'older' }];
        const text = 'word,translation,sentence\nkot,cat,1\nkot,cat,2\nkot,cat,3';

        expect(compare(text, [newer, older], 'translation')).toEqual({
            ...nothing,
            updated: { older: [['sentence', '', '1']], newer: [['sentence', '', '2']] },
            duplicates: 1
        });
    });

    it('adds rows that match no card, also with the id of a deleted card', () => {
        const result = compare('id,term,definition\ndeleted,róża,kwiat\n,koń,zwierzę\na,kot,zwierzę', [term], 'definition');

        expect(result).toEqual({ ...nothing, added: [['róża', 'kwiat'], ['koń', 'zwierzę']], unchanged: 1 });
    });

    it('looks for duplicates of new rows among the cards as they will be after the update', () => {
        const text = 'id,term,definition\n,pies,ssak\n,kot,zwierzę\n,kot,zwierzę\na,pies,ssak';

        expect(compare(text, [term], 'definition')).toEqual({
            ...nothing,
            added: [['kot', 'zwierzę']],
            updated: { a: [['term', 'kot', 'pies'], ['definition', 'zwierzę', 'ssak']] },
            duplicates: 2
        });
    });

    it('allows an update that makes two cards the same', () => {
        const text = 'id,term,definition\na,kot,zwierzę\nb,kot,zwierzę';

        expect(compare(text, [term, createDefinitionFlashcard('b', 'kto', 'zwierzę')], 'definition')).toEqual({
            ...nothing,
            updated: { b: [['term', 'kto', 'kot']] },
            unchanged: 1
        });
    });

    it('uses the first of two rows with the same id, also when that row has an error', () => {
        const text = 'id,term,definition\na,kotek,zwierzę\na,kocur,zwierzę\nb,,x\nb,y,x\nc,1,2,3\nc,1,2';

        expect(compare(text, [term, createDefinitionFlashcard('b')], 'definition')).toEqual({
            ...nothing,
            updated: { a: [['term', 'kot', 'kotek']] },
            errors: [
                { row: 3, reason: 'repeatedId', firstRow: 2 },
                { row: 4, reason: 'missingValue', column: 'term' },
                { row: 5, reason: 'repeatedId', firstRow: 4 },
                { row: 6, reason: 'tooManyValues' },
                { row: 7, reason: 'repeatedId', firstRow: 6 }
            ]
        });
    });

    it('does not change a card whose row lacks a required value, not even by another row', () => {
        const text = 'id,word,translation,sentence\na,kot,,To kot.\n,kot,cat,To kot.';

        expect(compare(text, [cat], 'translation')).toEqual({
            ...nothing,
            duplicates: 1,
            errors: [{ row: 2, reason: 'missingValue', column: 'translation' }]
        });
    });

    it('ignores differences that reading a file removes', () => {
        const stored = { ...dog, word: ' dzień\ndobry ', sentence: ' a\r\nb ', translatedSentence: null } as never;
        const row = 'dzień dobry,"a\nb",dog,';

        expect(compare(`id,word,sentence,translation,translated sentence\nb,${row}\n`, [stored], 'translation').unchanged).toBe(1);
        expect(compare(`word,sentence,translation,translated sentence\n${row}\n`, [stored], 'translation').unchanged).toBe(1);
    });

    it('accepts a missing value when the card lacks it too', () => {
        const blank = createDefinitionFlashcard('a', ' ', 'zwierzę');

        expect(compare('id,term,definition\na,,zwierzę', [blank], 'definition')).toEqual({ ...nothing, unchanged: 1 });
        expect(compare('id,term,definition\na,,', [blank], 'definition').errors).toEqual([
            { row: 2, reason: 'missingValue', column: 'definition' }
        ]);
    });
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
