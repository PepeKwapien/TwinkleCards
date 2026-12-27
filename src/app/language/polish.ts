import { ILanguareResource } from './language-resource.interface';

export class Polish implements ILanguareResource {
    get removeAllMarkedFlashcardsTitle(): string {
        return 'Usunąć wszystkie zaznaczenia?';
    }
    get removeAllMarkedFlashcardsDescription(): string {
        return 'To spowoduje, że Twoja kolekcja zostanie zresetowana i nie będzie miała żadnych zaznaczeń';
    }
    get removeAllMarked(): string {
        return 'Wyczyść';
    }
    get unnassignedGroupName(): string {
        return 'Nieprzypisane 🙈';
    }
    get loadMoreText(): string {
        return 'Załaduj więcej';
    }
    get optional(): string {
        return 'Opcjonalne';
    }

    get landingPageComponents(): { title: string; description: string; additional?: string[] | undefined }[] {
        return [
            {
                title: 'Jedno miejsce dla wszystkich Twoich fiszek 🗃️',
                description:
                    'TwinkleCards✨ to aplikacja dla entuzjastów fiszek od entuzjasty fiszek. Celem aplikacji jest sprawienie, by nauka fiszkami była przyjemniejsza i wygodniejsza',
                additional: ['Twórz swoje fiszki 👏', 'Zarządzaj nimi z łatwością 🙌', 'Baw się ucząc 🥳']
            },
            {
                title: 'Ucz się i zapamiętuj łatwiej 💡',
                description:
                    'TwinkleCards✨ spieszy z pomocą, by ułatwić Twój proces nauki. Zapomnij o przeszukiwaniu swojego obszernego zbioru fiszek, by znaleźć to jedno słówko, które masz na końcu języka...',
                additional: ['Przeszukuj słówka 🔍', 'Sortuj kolekcje 🗂️', 'Przeglądaj i przewracaj fiszki 🍳']
            },
            {
                title: 'Dziel się ze znajomymi 🤝',
                description:
                    'Może masz tego jednego przyjaciela, który udostępni ci swoją kolekcję. TwinkleCards✨ pozwala ci na wysyłanie Twoich kolekcji innym. Uwierzytelnienie nie jest wymagane',
                // additional: ['Browse collections of others 🧐', 'Make collections public 📡', '...or keep them hidden 🙈'],
                additional: ['Przeglądaj kolekcje znajomych 🧐', 'Udostępniaj kolekcje 📡', '...lub zachowaj je dla siebie 🙈']
            }
        ];
    }

    get confirmButton(): string {
        return 'Tak';
    }

    get cancelButton(): string {
        return 'Anuluj';
    }

    get defaultConfirmActionTitle(): string {
        return 'Nieodwracalna akcja';
    }

    get defaultConfirmActionDescription(): string {
        return 'Jesteś pewien/pewna?';
    }

    get saveButton(): string {
        return 'Zapisz';
    }

    get createButton(): string {
        return 'Stwórz';
    }

    get irreversibleConfirmation(): string {
        return 'Akcja jest nieodwracalna';
    }

    get translationFlashcardWord(): string {
        return 'Słowo';
    }

    get translationFlashcardSentence(): string {
        return 'Przykładowe zdanie';
    }

    get translationFlashcardTranslation(): string {
        return 'Tłumaczenie';
    }

    get translationFlashcardTranslatedSentence(): string {
        return 'Przetłumaczone zdanie';
    }

    get definitionFlashcardTerm(): string {
        return 'Termin';
    }

    get definitionFlashcardDefinition(): string {
        return 'Definicja';
    }

    get createFlashcardFormTitle(): string {
        return 'Nowa fiszka';
    }

    get editFlashcardFormTitle(): string {
        return 'Edytuj fiszkę';
    }

    get newCollectionGroupButton(): string {
        return 'Nowa grupa kolekcji';
    }

    getDeleteGroupTitle(groupName: string): string {
        return `Usunąć grupę ${groupName}?`;
    }

    get deleteCollectionGroupDescription(): string {
        return 'Ta akcja usunie wybraną grupę i wszystkie jej kolekcje';
    }

    get createCollectionGroupTitle(): string {
        return 'Nowa grupa kolekcji';
    }

    get editCollectionGroupTitle(): string {
        return 'Edytuj grupę kolekcji';
    }

    getDeleteCollectionTitle(collectionName: string): string {
        return `Usunąć kolekcję ${collectionName}?`;
    }

    get deleteCollectionDescription(): string {
        return 'Ta akcja usunie wybraną kolekcję i wszystkie jej fiszki';
    }

    get createCollectionTitle(): string {
        return 'Nowa kolekcja';
    }

    get editCollectionTitle(): string {
        return 'Edytuj kolekcję';
    }

    get emptyCollectionMessage(): string {
        return 'Kolekcja jest pusta';
    }

    get allMarkedMessage(): string {
        return 'Świetnie Ci idzie!';
    }

    get deleteFlashcardTitle(): string {
        return 'Usunąć tą fiszkę?';
    }

    get deleteFlashcardDescription(): string {
        return 'Ta akcja usunie wybraną fiszkę';
    }

    get hi(): string {
        return 'Hej';
    }

    get signin(): string {
        return 'Zaloguj';
    }

    get signout(): string {
        return 'Wyloguj';
    }

    get name(): string {
        return 'Nazwa';
    }

    get color(): string {
        return 'Kolor';
    }

    get description(): string {
        return 'Opis';
    }

    get collectionType(): string {
        return 'Typ kolekcji';
    }

    get exampleUse(): string {
        return 'Użycie';
    }

    get translatedUse(): string {
        return 'Użycie';
    }

    get group(): string {
        return 'Grupa';
    }

    get author(): string {
        return 'Autor';
    }

    get flashcards(): string {
        return 'Fiszki';
    }

    get landingFlashcard(): { word: string; sentence: string; translation: string; translatedSentence: string } {
        return {
            word: '星',
            sentence: '夜空に星がきらきら光る。',
            translation: 'gwiazda',
            translatedSentence: 'Na nocnym niebie migoczą gwiazdy.'
        };
    }

    get landingFlashcardHint(): string {
        return 'Śmiało, odwróć ją';
    }

    get yourCollections(): string {
        return 'Twoje kolekcje';
    }

    get study(): string {
        return 'Ucz się';
    }

    get flipAll(): string {
        return 'Odwróć wszystkie';
    }

    get showLearned(): string {
        return 'Pokaż opanowane';
    }

    get noSearchResults(): string {
        return 'Żadna fiszka nie pasuje do wyszukiwania';
    }

    get sortNewestFirst(): string {
        return 'Od najnowszych';
    }

    get sortOldestFirst(): string {
        return 'Od najstarszych';
    }

    get flip(): string {
        return 'Odwróć';
    }

    get learned(): string {
        return 'Opanowane';
    }

    get previousFlashcard(): string {
        return 'Poprzednia fiszka';
    }

    get nextFlashcard(): string {
        return 'Następna fiszka';
    }

    get signinWithGoogle(): string {
        return 'Zaloguj się przez Google';
    }

    get back(): string {
        return 'Wróć';
    }

    get close(): string {
        return 'Zamknij';
    }

    get edit(): string {
        return 'Edytuj';
    }

    get delete(): string {
        return 'Usuń';
    }

    get search(): string {
        return 'Szukaj';
    }

    get contact(): string {
        return 'Kontakt';
    }

    get importCsvButton(): string {
        return 'Importuj CSV';
    }

    get importFlashcardsTitle(): string {
        return 'Importuj fiszki';
    }

    get csvFile(): string {
        return 'Plik CSV';
    }

    get flashcardsFromCsvFile(): string {
        return 'Fiszki z pliku CSV';
    }

    get chooseFile(): string {
        return 'Wybierz plik';
    }

    get removeFile(): string {
        return 'Usuń plik';
    }

    get chooseCollectionTypeFirst(): string {
        return 'Najpierw wybierz typ kolekcji';
    }

    get expectedColumns(): string {
        return 'Pierwszy wiersz musi zawierać nazwy kolumn, w dowolnej kolejności:';
    }

    get updateFlashcardsHint(): string {
        return 'Aby zmienić istniejące fiszki, wyeksportuj kolekcję, edytuj plik i zaimportuj go tutaj. Zachowaj kolumnę id. Puste komórki i brakujące wiersze niczego nie zmieniają.';
    }

    getFlashcardsToAdd(count: number): string {
        return `Do dodania: ${count}`;
    }

    getFlashcardsToUpdate(count: number): string {
        return `Do zaktualizowania: ${count}`;
    }

    getUnchangedFlashcards(count: number): string {
        return `Bez zmian: ${count}`;
    }

    getDuplicatesSkipped(count: number): string {
        return `Pominięte duplikaty: ${count}`;
    }

    getRowsWithErrorsSkipped(count: number): string {
        return `Pominięte wiersze z błędami: ${count}`;
    }

    getIgnoredColumns(names: string): string {
        return `Pominięte kolumny: ${names}`;
    }

    getAndMore(count: number): string {
        return `i jeszcze ${count}`;
    }

    getMissingValueError(row: number, column: string): string {
        return `Wiersz ${row}: brak wartości w kolumnie „${column}”`;
    }

    getTooManyValuesError(row: number): string {
        return `Wiersz ${row}: więcej wartości niż kolumn. Tekst zawierający znak oddzielający kolumny musi być w cudzysłowie (").`;
    }

    getRepeatedIdError(row: number, firstRow: number): string {
        return `Wiersz ${row}: to samo id co w wierszu ${firstRow}`;
    }

    get textBefore(): string {
        return 'Było';
    }

    get textAfter(): string {
        return 'Będzie';
    }

    get noTextBefore(): string {
        return 'puste';
    }

    get importButton(): string {
        return 'Importuj';
    }

    get saving(): string {
        return 'Zapisywanie…';
    }

    get nothingToImport(): string {
        return 'W tym pliku nie ma nic nowego do zaimportowania';
    }

    getMissingColumnsError(names: string): string {
        return `Brakujące kolumny: ${names}. Sprawdź pierwszy wiersz pliku.`;
    }

    getRepeatedColumnError(name: string): string {
        return `Ta kolumna występuje więcej niż raz: ${name}`;
    }

    get noFlashcardsInFile(): string {
        return 'W tym pliku nie ma fiszek';
    }

    getUnclosedQuoteError(row: number): string {
        return `Cudzysłów otwarty w wierszu ${row} nie został zamknięty`;
    }

    get fileNotReadable(): string {
        return 'Nie udało się odczytać tego pliku. Zapisz go jako CSV z kodowaniem UTF-8 i spróbuj ponownie.';
    }

    get fileTooLarge(): string {
        return 'Ten plik jest za duży. Limit to 5 MB.';
    }

    get collectionTooLarge(): string {
        return 'Te fiszki nie zmieszczą się w jednej kolekcji. Podziel plik na kilka kolekcji.';
    }

    get changesTooLarge(): string {
        return 'Z tymi zmianami kolekcja byłaby za duża. Zaimportuj mniej zmian naraz lub skróć teksty.';
    }

    get flashcardsNotSaved(): string {
        return 'Nie udało się zapisać fiszek. Spróbuj ponownie.';
    }

    get exportCsvButton(): string {
        return 'Eksportuj CSV';
    }

    get exportedFileName(): string {
        return 'fiszki';
    }

    // The one that Excel expects in this language
    get csvSeparator(): string {
        return ';';
    }
}
