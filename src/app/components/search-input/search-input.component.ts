import { Component, EventEmitter, Input, OnDestroy, Output, ChangeDetectionStrategy } from '@angular/core';
import { FormControl } from '@angular/forms';
import { Subscription, debounceTime, distinctUntilChanged } from 'rxjs';
import { LanguageService } from 'src/app/services/language/language.service';

@Component({
    selector: 'app-search-input',
    templateUrl: './search-input.component.html',
    styleUrls: ['./search-input.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class SearchInputComponent implements OnDestroy {
    @Output() searchTerm: EventEmitter<string> = new EventEmitter<string>();
    @Output() searchTermEnter: EventEmitter<string> = new EventEmitter<string>();
    @Input() sendWithEnter = false;

    private _sub: Subscription;
    private _formControl = new FormControl('', { nonNullable: true });

    public get formControl(): FormControl<string> {
        return this._formControl;
    }

    public get searchText(): string {
        return this._languageService.languageResouce.search;
    }

    public get closeText(): string {
        return this._languageService.languageResouce.close;
    }

    constructor(private _languageService: LanguageService) {
        this._sub = this.formControl.valueChanges
            .pipe(distinctUntilChanged(), debounceTime(300))
            .subscribe({ next: (value) => this.searchTerm.emit(value) });
    }

    ngOnDestroy(): void {
        this._sub.unsubscribe();
    }

    public clear() {
        this._formControl.setValue('');
    }

    public onEnter($event: Event) {
        $event.preventDefault();
        if (this._formControl.value.length > 0) {
            this.searchTermEnter.emit(this._formControl.value);
        }
    }
}
