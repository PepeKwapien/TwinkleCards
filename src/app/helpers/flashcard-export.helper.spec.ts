import { English } from '../language/english';
import { Polish } from '../language/polish';
import { IBaseFlashcard } from '../models/documents/flashcards/base-flashcard.interface';
import { createDefinitionFlashcard, createTranslationFlashcard } from '../testing/firebase-fakes';
import { CollectionType } from '../types/collection-type.type';
import { getCsvFileName, writeFlashcards } from './flashcard-export.helper';
import { compareWithFlashcards, readFlashcards } from './flashcard-import.helper';

describe('writeFlashcards', () => {
    const at = (seconds: number) => ({ createdAt: new Date(seconds * 1000) });

    it('writes a translation collection from the oldest card, with empty cells for missing sentences', () => {
        const flashcards = [
            { ...createTranslationFlashcard('c', 'koń', 'horse'), ...at(3) },
            { id: 'a', word: 'kot', translation: 'cat', ...at(1) } as IBaseFlashcard,
            { ...createTranslationFlashcard('b', 'pies', 'dog'), ...at(2), translatedSentence: 'Yes, a dog.' }
        ];

        expect(writeFlashcards(flashcards, 'translation', new English())).toBe(
            'id,Word,Example sentence,Translation,Translated sentence\r\n' +
                'a,kot,,cat,\r\nb,pies,sentence,dog,"Yes, a dog."\r\nc,koń,sentence,horse,translated sentence\r\n'
        );
        expect(flashcards[0].id).toBe('c');
    });

    it('writes a definition collection in Polish', () => {
        expect(writeFlashcards([createDefinitionFlashcard('a', 'kot', 'ssak; zwierzę')], 'definition', new Polish())).toBe(
            'id;Termin;Definicja\r\na;kot;"ssak; zwierzę"\r\n'
        );
    });

    it('writes only the names of the columns for an empty collection, which has nothing to import', () => {
        const text = writeFlashcards([], 'definition', new English());

        expect(text).toBe('id,Term,Definition\r\n');
        expect(readFlashcards(text, 'definition', true)).toEqual({ reason: 'noRows' });
    });

    const texts = [
        'a, b; c\td', '"quoted" text', '"', 'say "hi"', 'two\nlines', 'two\r\nlines', '\n  a\n\n b ', '  spaces  ', 'źdźbło', '夜空に星',
        '<b>bold</b>', '=1+1', '+1', '-1', '@a', ' ', "'", ',', ';', '\u00a0x\ufeff', 'id', '👩‍🚀'
    ];

    for (const [language, resource] of [['English', new English()], ['Polish', new Polish()]] as const) {
        for (const type of ['definition', 'translation'] as CollectionType[]) {
            it(`gives a ${language} ${type} file that changes nothing when it is imported unedited`, () => {
                const flashcards = texts.flatMap<object>((text, i) => {
                    const other = texts[(i + 1) % texts.length];
                    return type === 'definition'
                        ? [createDefinitionFlashcard(`${i}`, text, other), createDefinitionFlashcard(`${i}-2`, text, other)]
                        : [
                              { ...createTranslationFlashcard(`${i}`, text, other), sentence: other, translatedSentence: text },
                              { ...createTranslationFlashcard(`${i}-2`, text, other), sentence: undefined, translatedSentence: null }
                          ];
                }) as IBaseFlashcard[];
                const content = readFlashcards(writeFlashcards(flashcards, type, resource), type, true);

                if ('reason' in content) {
                    return fail(content);
                }

                expect(compareWithFlashcards(content, flashcards, type)).toEqual({
                    newRows: [],
                    updates: [],
                    unchangedCount: flashcards.length,
                    duplicateCount: 0,
                    rowErrors: [],
                    ignoredColumns: []
                });
            });
        }
    }
});

describe('getCsvFileName', () => {
    for (const [name, fileName] of [
        ['Japanese – 日本語', 'Japanese – 日本語.csv'],
        ['A/B: test?', 'A B test.csv'],
        ['a\\b*c"d<e>f|g\nh', 'a b c d e f g h.csv'],
        ['v1.2', 'v1.2.csv'],
        ['..hidden.', 'hidden.csv'],
        [' ??? ', 'fiszki.csv'],
        ['...', 'fiszki.csv']
    ]) {
        it(`turns ${JSON.stringify(name)} into ${fileName}`, () => {
            expect(getCsvFileName(name, 'fiszki')).toBe(fileName);
        });
    }
});
