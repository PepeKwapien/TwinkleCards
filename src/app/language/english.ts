import { ILanguareResource } from './language-resource.interface';

export class English implements ILanguareResource {
    get removeAllMarkedFlashcardsTitle(): string {
        return 'Remove all marks for flashcards?';
    }
    get removeAllMarkedFlashcardsDescription(): string {
        return 'This action will reset your collection to not have any marks for flashcards';
    }
    get removeAllMarked(): string {
        return 'Clear all';
    }
    get unnassignedGroupName(): string {
        return 'Unassigned 🙈';
    }
    get loadMoreText(): string {
        return 'Load more';
    }
    get optional(): string {
        return 'Optional';
    }

    get hi(): string {
        return 'Hi';
    }

    get signin(): string {
        return 'Sign in';
    }

    get signout(): string {
        return 'Sign out';
    }

    get deleteFlashcardDescription(): string {
        return 'This action will remove the selected flashcard';
    }

    get deleteFlashcardTitle(): string {
        return 'Delete this flashcard?';
    }

    get emptyCollectionMessage(): string {
        return 'This collection is empty';
    }

    get allMarkedMessage(): string {
        return "You're doing great!";
    }

    get author(): string {
        return 'Author';
    }

    get flashcards(): string {
        return 'Flashcards';
    }

    get createCollectionTitle(): string {
        return 'New collection';
    }

    get editCollectionTitle(): string {
        return 'Edit collection';
    }

    get group(): string {
        return 'Group';
    }

    get exampleUse(): string {
        return 'Example use';
    }

    get translatedUse(): string {
        return 'Translated use';
    }

    get collectionType(): string {
        return 'Collection type';
    }

    get description(): string {
        return 'Description';
    }

    get editCollectionGroupTitle(): string {
        return 'Edit collection group';
    }

    get createCollectionGroupTitle(): string {
        return 'New collection group';
    }

    get color(): string {
        return 'Color';
    }

    get name(): string {
        return 'Name';
    }

    getDeleteGroupTitle(groupName: string): string {
        return `Delete group '${groupName}'?`;
    }

    getDeleteCollectionTitle(collectionName: string): string {
        return `Delete collection ${collectionName}?`;
    }

    get deleteCollectionGroupDescription(): string {
        return 'This action will remove the group and all of the collections inside it';
    }

    get deleteCollectionDescription(): string {
        return 'This action will remove the collection and all of the flashcards inside it';
    }

    get irreversibleConfirmation(): string {
        return 'This is irreversible. Are you sure?';
    }

    get newCollectionGroupButton(): string {
        return 'New collection group';
    }

    get createFlashcardFormTitle(): string {
        return 'New flashcard';
    }

    get editFlashcardFormTitle(): string {
        return 'Edit flashcard';
    }

    get definitionFlashcardTerm(): string {
        return 'Term';
    }

    get definitionFlashcardDefinition(): string {
        return 'Definition';
    }

    get createButton(): string {
        return 'Create';
    }

    get saveButton(): string {
        return 'Save';
    }

    get translationFlashcardWord(): string {
        return 'Word';
    }

    get translationFlashcardSentence(): string {
        return 'Example sentence';
    }

    get translationFlashcardTranslation(): string {
        return 'Translation';
    }

    get translationFlashcardTranslatedSentence(): string {
        return 'Translated sentence';
    }

    get defaultConfirmActionTitle(): string {
        return 'Irreversible action';
    }

    get defaultConfirmActionDescription(): string {
        return 'Are you sure?';
    }
    get confirmButton(): string {
        return 'Yes';
    }

    get cancelButton(): string {
        return 'Cancel';
    }

    get landingPageComponents(): { title: string; description: string; additional?: string[] | undefined }[] {
        return [
            {
                title: 'One place for all your flashcards 🗃️',
                description:
                    'TwinkleCards✨ is an app from a flashcard lover for other flashcard lovers. The goal is to make the process of studying with flashcard easier and more convenient',
                additional: ['Create your flashcards 👏', 'Manage them with ease 🙌', 'Have fun while studying 🥳']
            },
            {
                title: 'Study and memorize easier 💡',
                description:
                    'TwinkleCards✨ is here to make your learning process easier. No more searching through hundreds of your flashcards to find that one word that you have on the tip of your tongue...',
                additional: ['Search for words 🔍', 'Sort your collections 🗂️', 'View and flip flashcards 🍳']
            },
            {
                title: 'Share with your friends 🤝',
                description:
                    'Maybe there is that one special friend that will share their collections with you. You can share your TwinkleCards✨ collection by copying the link. Authentication is not required',
                // additional: ['Browse collections of others 🧐', 'Make collections public 📡', '...or keep them hidden 🙈'],
                additional: ['Browse collections of friends 🧐', 'Share your collections 📡', '...or keep them hidden 🙈']
            }
        ];
    }

    get landingFlashcard(): { word: string; sentence: string; translation: string; translatedSentence: string } {
        return {
            word: '星',
            sentence: '夜空に星がきらきら光る。',
            translation: 'star',
            translatedSentence: 'Stars twinkle in the night sky.'
        };
    }

    get landingFlashcardHint(): string {
        return 'Go on, flip it';
    }

    get yourCollections(): string {
        return 'Your collections';
    }

    get study(): string {
        return 'Study';
    }

    get flipAll(): string {
        return 'Flip all';
    }

    get showLearned(): string {
        return 'Show learned';
    }

    get noSearchResults(): string {
        return 'No flashcards match your search';
    }

    get sortNewestFirst(): string {
        return 'Newest first';
    }

    get sortOldestFirst(): string {
        return 'Oldest first';
    }

    get flip(): string {
        return 'Flip';
    }

    get learned(): string {
        return 'Learned';
    }

    get previousFlashcard(): string {
        return 'Previous flashcard';
    }

    get nextFlashcard(): string {
        return 'Next flashcard';
    }

    get signinWithGoogle(): string {
        return 'Sign in with Google';
    }

    get back(): string {
        return 'Back';
    }

    get close(): string {
        return 'Close';
    }

    get edit(): string {
        return 'Edit';
    }

    get delete(): string {
        return 'Delete';
    }

    get search(): string {
        return 'Search';
    }

    get contact(): string {
        return 'Contact';
    }

    get importCsvButton(): string {
        return 'Import CSV';
    }

    get importFlashcardsTitle(): string {
        return 'Import flashcards';
    }

    get csvFile(): string {
        return 'CSV file';
    }

    get flashcardsFromCsvFile(): string {
        return 'Flashcards from a CSV file';
    }

    get chooseFile(): string {
        return 'Choose file';
    }

    get removeFile(): string {
        return 'Remove file';
    }

    get chooseCollectionTypeFirst(): string {
        return 'Choose a collection type first';
    }

    get expectedColumns(): string {
        return 'The first row must name the columns, in any order:';
    }

    get updateFlashcardsHint(): string {
        return 'To change existing flashcards, export the collection, edit the file and import it here. Keep the id column. Empty cells and missing rows change nothing.';
    }

    getFlashcardsToAdd(count: number): string {
        return `To add: ${count}`;
    }

    getFlashcardsToUpdate(count: number): string {
        return `To update: ${count}`;
    }

    getUnchangedFlashcards(count: number): string {
        return `Unchanged: ${count}`;
    }

    getDuplicatesSkipped(count: number): string {
        return `Duplicates skipped: ${count}`;
    }

    getRowsWithErrorsSkipped(count: number): string {
        return `Rows with errors skipped: ${count}`;
    }

    getIgnoredColumns(names: string): string {
        return `Ignored columns: ${names}`;
    }

    getAndMore(count: number): string {
        return `and ${count} more`;
    }

    getMissingValueError(row: number, column: string): string {
        return `Row ${row}: no value in "${column}"`;
    }

    getTooManyValuesError(row: number): string {
        return `Row ${row}: more values than columns. Text that contains the column separator must be in quotation marks (").`;
    }

    getRepeatedIdError(row: number, firstRow: number): string {
        return `Row ${row}: the same id as in row ${firstRow}`;
    }

    get textBefore(): string {
        return 'Before';
    }

    get textAfter(): string {
        return 'After';
    }

    get noTextBefore(): string {
        return 'empty';
    }

    get importButton(): string {
        return 'Import';
    }

    get saving(): string {
        return 'Saving…';
    }

    get nothingToImport(): string {
        return 'There is nothing new to import from this file';
    }

    getMissingColumnsError(names: string): string {
        return `Missing columns: ${names}. Check the first row of the file.`;
    }

    getRepeatedColumnError(name: string): string {
        return `This column appears more than once: ${name}`;
    }

    get noFlashcardsInFile(): string {
        return 'There are no flashcards in this file';
    }

    getUnclosedQuoteError(row: number): string {
        return `The quotation mark opened in row ${row} is never closed`;
    }

    get fileNotReadable(): string {
        return 'This file could not be read. Save it as CSV with UTF-8 encoding and try again.';
    }

    get fileTooLarge(): string {
        return 'This file is too large. The limit is 5 MB.';
    }

    get collectionTooLarge(): string {
        return 'These flashcards will not fit in one collection. Split the file between several collections.';
    }

    get changesTooLarge(): string {
        return 'The collection would be too large with these changes. Import fewer changes at once or shorten the texts.';
    }

    get flashcardsNotSaved(): string {
        return 'The flashcards could not be saved. Try again.';
    }

    get exportCsvButton(): string {
        return 'Export CSV';
    }

    get exportedFileName(): string {
        return 'flashcards';
    }

    // The one that Excel expects in this language
    get csvSeparator(): string {
        return ',';
    }
}
