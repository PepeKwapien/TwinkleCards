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
