import { AfterViewInit, Component, Input, OnDestroy, OnInit, TemplateRef, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { Subscription, combineLatest, distinctUntilChanged, filter, switchMap, tap } from 'rxjs';
import { CollectionDocument } from 'src/app/models/documents/collection.document';
import { IUserCollectionGroup } from 'src/app/models/documents/user-collection-group.document';
import { IBaseFlashcard } from 'src/app/models/documents/flashcards/base-flashcard.interface';
import { IDefinitionFlashcard } from 'src/app/models/documents/flashcards/definition-flashcard.interface';
import { ITranslationFlashcard } from 'src/app/models/documents/flashcards/translation-flashcard.interface';
import { IFlashcardWithFlipState } from 'src/app/types/flashcard-with-flip-state.type';
import { CollectionRepositoryService } from 'src/app/services/collection-repository/collection-repository.service';
import { ModalService } from 'src/app/services/modal/modal.service';
import { UserRepositoryService } from 'src/app/services/user-repository/user-repository.service';
import { DropdownMenuProperties } from '../dropdown-menu/dropdown-menu.component';
import { Timestamp } from '@angular/fire/firestore';
import { IModalProperties } from 'src/app/types/modal-properties.type';
import { AuthService } from 'src/app/services/auth/auth.service';
import { MarkFlashcardsService } from 'src/app/services/mark-flashcards/mark-flashcards.service';
import { LanguageService } from 'src/app/services/language/language.service';
import { downloadText } from 'src/app/helpers/download.helper';
import { getCsvFileName, writeFlashcards } from 'src/app/helpers/flashcard-export.helper';

enum CollectionSortOptions {
    alphabeticalAsc = 'Alphabetical Ascending',
    alphabeticalDsc = 'Alphabetical Descending',
    dateAsc = 'Date Ascending',
    dateDsc = 'Date Descending'
}

@Component({
    selector: 'app-collection',
    templateUrl: './collection.component.html',
    styleUrls: ['./collection.component.scss'],
    providers: [MarkFlashcardsService],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class CollectionComponent implements OnInit, AfterViewInit, OnDestroy {
    // bindToComponentInputs: true
    @Input() collectionId!: string;

    @ViewChild('sortIcon') sortIcon!: TemplateRef<Element>;
    @ViewChild('definitionFlashcardForm') definitionFlashcardForm!: TemplateRef<Element>;
    @ViewChild('translationFlashcardForm') translationFlashcardForm!: TemplateRef<Element>;

    public showMarked: boolean = false;
    public limit: number = 52;

    private _sub: Subscription;

    private _collection: CollectionDocument | undefined;
    private _collectionGroup: IUserCollectionGroup | undefined;
    private _username: string | null | undefined;
    private _flashcardsWithFlipState: IFlashcardWithFlipState[];
    private _flashcardsWithFlipStateCopy: IFlashcardWithFlipState[];
    private _filteredFlashcardsWithFlipState: IFlashcardWithFlipState[];
    private _flipState: boolean;
    private _sortDropdownProperties: DropdownMenuProperties<CollectionSortOptions> = {
        mainButton: '',
        options: [],
        showArrow: true,
        selectBehavior: { initValue: 1 }
    };

    private _collectionFilterValue: string = '';
    private _collectionSortOption: CollectionSortOptions = CollectionSortOptions.dateAsc;

    public get collection(): CollectionDocument | undefined {
        return this._collection;
    }

    // Known only to the owner, because groups are stored in the user's document
    public get collectionGroup(): IUserCollectionGroup | undefined {
        return this.isUserOwner ? this._collectionGroup : undefined;
    }

    public get flashcardsWithFlipState(): IFlashcardWithFlipState[] {
        if (!this.showMarked && this.isUserOwner) {
            return this._filteredFlashcardsWithFlipState.filter(
                (flashcardWithFlipState) => !this.isFlashcardMarked(flashcardWithFlipState.flashcard.id)
            );
        }

        return this._filteredFlashcardsWithFlipState;
    }

    public get newFlashcardsWithFlipState(): IFlashcardWithFlipState[] {
        return this._flashcardsWithFlipStateCopy;
    }

    public get flipState(): boolean {
        return this._flipState;
    }

    public get sortDropdownProperties(): DropdownMenuProperties<CollectionSortOptions> {
        return this._sortDropdownProperties;
    }

    public get username() {
        if (this._username === null) {
            return 'Anonymous';
        }
        return this._username;
    }

    public get isUserOwner(): boolean {
        return this._authService.isUserAuthenticated && this._authService.userId === this.collection?.ownerId;
    }

    public get noFlashcardsOnScreen(): boolean {
        return this._collection!.flashcards.length === 0 || (this.areAllFlashcardsMarked && !this.showMarked);
    }

    public get areAllFlashcardsMarked(): boolean {
        if (!this.isUserOwner) {
            return false;
        }

        return this._flashcardsWithFlipState.every((flashcardWithFlipState) =>
            this.isFlashcardMarked(flashcardWithFlipState.flashcard.id)
        );
    }

    public get areAnyFlashcardsMakred(): boolean {
        return this._flashcardsWithFlipState.some((flashcardWithFlipState) =>
            this.isFlashcardMarked(flashcardWithFlipState.flashcard.id)
        );
    }

    public get markedCount(): number {
        return this._flashcardsWithFlipState.filter(({ flashcard }) => this.isFlashcardMarked(flashcard.id)).length;
    }

    public get sortText() {
        switch (this._collectionSortOption) {
            case CollectionSortOptions.alphabeticalAsc:
                return 'A–Z';
            case CollectionSortOptions.alphabeticalDsc:
                return 'Z–A';
            case CollectionSortOptions.dateAsc:
                return this._languageService.languageResouce.sortOldestFirst;
            case CollectionSortOptions.dateDsc:
                return this._languageService.languageResouce.sortNewestFirst;
        }
    }

    public get authorText() {
        return this._languageService.languageResouce.author;
    }

    public get flashcardsText() {
        return this._languageService.languageResouce.flashcards;
    }

    public get learnedText() {
        return this._languageService.languageResouce.learned;
    }

    public get showLearnedText() {
        return this._languageService.languageResouce.showLearned;
    }

    public get studyText() {
        return this._languageService.languageResouce.study;
    }

    public get newFlashcardText() {
        return this._languageService.languageResouce.createFlashcardFormTitle;
    }

    public get importCsvText() {
        return this._languageService.languageResouce.importCsvButton;
    }

    public get exportCsvText() {
        return this._languageService.languageResouce.exportCsvButton;
    }

    public get flipAllText() {
        return this._languageService.languageResouce.flipAll;
    }

    public get noSearchResultsText() {
        return this._languageService.languageResouce.noSearchResults;
    }

    public get emptyCollectionMessage() {
        return this._languageService.languageResouce.emptyCollectionMessage;
    }

    public get allMarkedMessage() {
        return this._languageService.languageResouce.allMarkedMessage;
    }

    public get loadMoreText() {
        return this._languageService.languageResouce.loadMoreText;
    }

    public get removeAllMarked() {
        return this._languageService.languageResouce.removeAllMarked;
    }

    constructor(
        private _collectionRepository: CollectionRepositoryService,
        private _userRepository: UserRepositoryService,
        private _modalService: ModalService,
        private _authService: AuthService,
        private _markFlashcardService: MarkFlashcardsService,
        private _languageService: LanguageService
    ) {
        this._sub = new Subscription();

        this._flipState = false;
        this._flashcardsWithFlipState = [];
        // It's so that play collection does not randomize actual collection on screen
        this._flashcardsWithFlipStateCopy = [];
        this._filteredFlashcardsWithFlipState = [];

        const collection$ = this._collectionRepository.collection$.pipe(filter((collection) => collection != undefined));

        const username$ = collection$.pipe(switchMap((col) => this._userRepository.readUsername(col!.ownerId)));

        const subscription = combineLatest([collection$, username$])
            .pipe(distinctUntilChanged((previous, current) => JSON.stringify(previous) === JSON.stringify(current)))
            .subscribe({
                next: (value) => {
                    this._collection = value[0];
                    this._username = value[1];
                    if (this._collection) {
                        const mapFlippedStateFromExistingArray = (flashcard: IBaseFlashcard) => {
                            const foundMatchingFlashcard = this._flashcardsWithFlipState.find(
                                (lookingFor) => lookingFor.flashcard.id === flashcard.id
                            );
                            const flipped = foundMatchingFlashcard ? foundMatchingFlashcard.flipped : this._flipState;

                            return { flashcard, flipped };
                        };

                        this._flashcardsWithFlipState = this._collection.flashcards.map(mapFlippedStateFromExistingArray);

                        this._markFlashcardService.markedFlashcards = this._collection.markedFlashcards;

                        this.sort(this._collectionSortOption);
                        this.filter(this._collectionFilterValue);
                    }
                }
            });

        this._sub.add(subscription);
    }

    ngOnInit() {
        this._collectionRepository.setupCollectionChangesListener(this.collectionId);
        this._markFlashcardService.collectionId = this.collectionId;
        this._sub.add(
            this._authService.user$.subscribe((user) => {
                this._collectionGroup = user.collectionGroups.find((group) =>
                    group.collections.some((collection) => collection.id === this.collectionId)
                );
            })
        );
    }

    ngAfterViewInit(): void {
        this._sortDropdownProperties = {
            ...this._sortDropdownProperties,
            mainButtonTemplate: this.sortIcon,
            options: [
                { display: this._languageService.languageResouce.sortNewestFirst, emitValue: CollectionSortOptions.dateDsc },
                { display: this._languageService.languageResouce.sortOldestFirst, emitValue: CollectionSortOptions.dateAsc },
                { display: 'A–Z', emitValue: CollectionSortOptions.alphabeticalAsc },
                { display: 'Z–A', emitValue: CollectionSortOptions.alphabeticalDsc }
            ]
        };
    }

    ngOnDestroy(): void {
        this._collectionRepository.stopCollectionChangesListener();
        this._sub.unsubscribe();
    }

    public playCollection(templateRef: TemplateRef<Element>): void {
        this._flashcardsWithFlipStateCopy = this._flashcardsWithFlipState.map((flashcardWithFlipState) => {
            return { ...flashcardWithFlipState, flipped: this._flipState };
        });

        if (!this.showMarked && this.isUserOwner) {
            this._flashcardsWithFlipStateCopy = this._flashcardsWithFlipStateCopy.filter(
                (flashcardWithFlipState) => !this.isFlashcardMarked(flashcardWithFlipState.flashcard.id)
            );
        }

        this._modalService.open(templateRef, { showClose: false, transparentBackground: false });
    }

    public async clearAllMarked() {
        var result = await this._modalService.getConfirmation({
            title: this._languageService.languageResouce.removeAllMarkedFlashcardsTitle,
            description: this._languageService.languageResouce.removeAllMarkedFlashcardsDescription
        });

        if (result) {
            this._markFlashcardService.clearAllMarked();
        }
    }

    public openCreateFlashcardModal(): void {
        this.openModal(this._collection!.type === 'definition' ? this.definitionFlashcardForm : this.translationFlashcardForm);
    }

    /** Downloads all the flashcards, whatever the page shows at the moment. */
    public exportFlashcards(): void {
        const { name, flashcards, type } = this._collection!;
        const texts = this._languageService.languageResouce;
        downloadText(getCsvFileName(name, texts.exportedFileName), writeFlashcards(flashcards, type, texts));
    }

    public openModal(templateRef: TemplateRef<Element>, modalProperties?: IModalProperties): void {
        if (modalProperties) {
            this._modalService.open(templateRef, modalProperties);
        } else {
            this._modalService.open(templateRef);
        }
    }

    public flip() {
        this._flipState = !this._flipState;
        for (let i = 0; i < this._flashcardsWithFlipState.length; i++) {
            this._flashcardsWithFlipState[i].flipped = this._flipState;
        }
    }

    public correctFlipState() {
        if (!this._flashcardsWithFlipState.some((flashcardWithFlipState) => flashcardWithFlipState.flipped === this._flipState)) {
            this._flipState = !this._flipState;
        }
    }

    public isFlashcardMarked(flashcardId: string): boolean {
        return this._markFlashcardService.isFlashcardMarked(flashcardId);
    }

    public async toggleFlashcardMark(flashcardId: string) {
        await this._markFlashcardService.toggleFlashcardMark(flashcardId);
    }

    public sort(event: CollectionSortOptions): void {
        this._collectionSortOption = event;

        switch (event) {
            case CollectionSortOptions.alphabeticalAsc:
                this._flashcardsWithFlipState.sort((a, b) => this._sortByTerm(a, b, false));
                return;
            case CollectionSortOptions.alphabeticalDsc:
                this._flashcardsWithFlipState.sort((a, b) => this._sortByTerm(a, b, true));
                return;
            case CollectionSortOptions.dateAsc:
                this._flashcardsWithFlipState.sort(
                    (a, b) =>
                        (a.flashcard.createdAt as Timestamp).toDate().getTime() -
                        (b.flashcard.createdAt as Timestamp).toDate().getTime()
                );
                return;
            case CollectionSortOptions.dateDsc:
                this._flashcardsWithFlipState.sort(
                    (a, b) =>
                        (b.flashcard.createdAt as Timestamp).toDate().getTime() -
                        (a.flashcard.createdAt as Timestamp).toDate().getTime()
                );
                return;
        }
    }

    public filter(value: string): void {
        this._collectionFilterValue = value;

        if (value === '') {
            this._filteredFlashcardsWithFlipState = this._flashcardsWithFlipState;
            return;
        }

        this._filteredFlashcardsWithFlipState = this._flashcardsWithFlipState.filter((flashcard) => {
            let stringifiedContent = '';

            if (this._collection?.type == 'definition') {
                const definitionFlashcard = flashcard.flashcard as IDefinitionFlashcard;
                stringifiedContent += definitionFlashcard.term;
                stringifiedContent += ' ';
                stringifiedContent += definitionFlashcard.definition;
            } else {
                const translationFlashcard = flashcard.flashcard as ITranslationFlashcard;
                stringifiedContent += translationFlashcard.word;
                stringifiedContent += ' ';
                stringifiedContent += translationFlashcard.translation;

                if (translationFlashcard.sentence) {
                    stringifiedContent += ' ';
                    stringifiedContent += translationFlashcard.sentence;
                }
                if (translationFlashcard.translatedSentence) {
                    stringifiedContent += ' ';
                    stringifiedContent += translationFlashcard.translatedSentence;
                }
            }

            stringifiedContent = stringifiedContent.toLocaleLowerCase();

            return stringifiedContent.includes(value.toLocaleLowerCase());
        });
    }

    public trackBy(index: number, flashcard: IFlashcardWithFlipState) {
        return `${flashcard.flashcard.id}`;
    }

    public getFlashcardDelay(index: number): number {
        return Math.min(0.03 * (index % 52), 0.45);
    }

    public increaseLimit() {
        this.limit += 52;
    }

    private _sortByTerm(a: IFlashcardWithFlipState, b: IFlashcardWithFlipState, descending: boolean) {
        let result = 0;
        if (this._collection!.type === 'definition') {
            result = (a.flashcard as IDefinitionFlashcard).term.localeCompare((b.flashcard as IDefinitionFlashcard).term);
        } else {
            result = (a.flashcard as ITranslationFlashcard).word.localeCompare((b.flashcard as ITranslationFlashcard).word);
        }

        if (descending) {
            result *= -1;
        }

        return result;
    }
}
