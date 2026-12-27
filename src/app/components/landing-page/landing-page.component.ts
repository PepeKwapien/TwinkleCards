import { Component, ChangeDetectionStrategy } from '@angular/core';
import { isFlipClick } from 'src/app/helpers/flip.helper';
import { AuthService } from 'src/app/services/auth/auth.service';
import { LanguageService } from 'src/app/services/language/language.service';
import { CollectionGroupColorType } from 'src/app/types/color.type';

@Component({
    selector: 'app-landing-page',
    templateUrl: './landing-page.component.html',
    styleUrls: ['./landing-page.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class LandingPageComponent {
    public landingPageComponents: { title: string; description: string; additional?: string[] }[];
    public handColors: CollectionGroupColorType[] = ['blue', 'yellow', 'pink'];
    public flashcardFlipped = false;

    public get flashcard() {
        return this._languageService.languageResouce.landingFlashcard;
    }

    public get flashcardHint(): string {
        return this._languageService.languageResouce.landingFlashcardHint;
    }

    public get flipText(): string {
        return this._languageService.languageResouce.flip;
    }

    public get signInText(): string {
        return this._languageService.languageResouce.signinWithGoogle;
    }

    constructor(private _authService: AuthService, private _languageService: LanguageService) {
        this.landingPageComponents = this._languageService.languageResouce.landingPageComponents;
    }

    public flipFlashcard($event: Event): void {
        if (isFlipClick($event)) {
            this.flashcardFlipped = !this.flashcardFlipped;
        }
    }

    public async signWithGooglePopup(): Promise<void> {
        await this._authService.signWithGooglePopup();
    }
}
