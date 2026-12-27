export interface ILanguareResource {
    // landing page
    get landingPageComponents(): { title: string; description: string; additional?: string[] }[];
    get landingFlashcard(): { word: string; sentence: string; translation: string; translatedSentence: string };
    get landingFlashcardHint(): string;

    // modal
    get confirmButton(): string;
    get cancelButton(): string;
    get defaultConfirmActionTitle(): string;
    get defaultConfirmActionDescription(): string;
    get saveButton(): string;
    get createButton(): string;
    get irreversibleConfirmation(): string;
    get removeAllMarkedFlashcardsTitle(): string;
    get removeAllMarkedFlashcardsDescription(): string;

    // flashcard form
    get translationFlashcardWord(): string;
    get translationFlashcardSentence(): string;
    get translationFlashcardTranslation(): string;
    get translationFlashcardTranslatedSentence(): string;
    get definitionFlashcardTerm(): string;
    get definitionFlashcardDefinition(): string;
    get createFlashcardFormTitle(): string;
    get editFlashcardFormTitle(): string;

    // collection group
    get yourCollections(): string;
    get newCollectionGroupButton(): string;
    getDeleteGroupTitle(groupName: string): string;
    get deleteCollectionGroupDescription(): string;
    get createCollectionGroupTitle(): string;
    get editCollectionGroupTitle(): string;

    // collection
    getDeleteCollectionTitle(collectionName: string): string;
    get deleteCollectionDescription(): string;
    get createCollectionTitle(): string;
    get editCollectionTitle(): string;
    get emptyCollectionMessage(): string;
    get allMarkedMessage(): string;
    get loadMoreText(): string;
    get study(): string;
    get flipAll(): string;
    get showLearned(): string;
    get noSearchResults(): string;
    get sortNewestFirst(): string;
    get sortOldestFirst(): string;

    // flashcard
    get deleteFlashcardTitle(): string;
    get deleteFlashcardDescription(): string;
    get flip(): string;
    get learned(): string;
    get previousFlashcard(): string;
    get nextFlashcard(): string;

    // importing flashcards from a file
    get importCsvButton(): string;
    get importFlashcardsTitle(): string;
    get csvFile(): string;
    get flashcardsFromCsvFile(): string;
    get chooseFile(): string;
    get removeFile(): string;
    get chooseCollectionTypeFirst(): string;
    get expectedColumns(): string;
    get updateFlashcardsHint(): string;
    getFlashcardsToAdd(count: number): string;
    getFlashcardsToUpdate(count: number): string;
    getUnchangedFlashcards(count: number): string;
    getDuplicatesSkipped(count: number): string;
    getRowsWithErrorsSkipped(count: number): string;
    getIgnoredColumns(names: string): string;
    getAndMore(count: number): string;
    getMissingValueError(row: number, column: string): string;
    getTooManyValuesError(row: number): string;
    getRepeatedIdError(row: number, firstRow: number): string;
    get textBefore(): string;
    get textAfter(): string;
    get noTextBefore(): string;
    get importButton(): string;
    get saving(): string;
    get nothingToImport(): string;
    getMissingColumnsError(names: string): string;
    getRepeatedColumnError(name: string): string;
    get noFlashcardsInFile(): string;
    getUnclosedQuoteError(row: number): string;
    get fileNotReadable(): string;
    get fileTooLarge(): string;
    get collectionTooLarge(): string;
    get changesTooLarge(): string;
    get flashcardsNotSaved(): string;

    // exporting flashcards to a file
    get exportCsvButton(): string;
    get exportedFileName(): string;
    get csvSeparator(): string;

    // auth
    get hi(): string;
    get signin(): string;
    get signinWithGoogle(): string;
    get signout(): string;

    // universal
    get name(): string;
    get color(): string;
    get description(): string;
    get collectionType(): string;
    get exampleUse(): string;
    get translatedUse(): string;
    get group(): string;
    get author(): string;
    get flashcards(): string;
    get optional(): string;
    get unnassignedGroupName(): string;
    get removeAllMarked(): string;
    get back(): string;
    get close(): string;
    get edit(): string;
    get delete(): string;
    get search(): string;
    get contact(): string;
}
