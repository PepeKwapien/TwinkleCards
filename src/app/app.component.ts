import { Component, ChangeDetectionStrategy } from '@angular/core';
import { LanguageService } from './services/language/language.service';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class AppComponent {
    title = 'TwinkleCards';

    public get contactText(): string {
        return this._languageService.languageResouce.contact;
    }

    constructor(private _languageService: LanguageService) {}
}
