import { Location } from '@angular/common';
import { Component, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from 'src/app/services/auth/auth.service';
import { LanguageService } from 'src/app/services/language/language.service';

@Component({
    selector: 'app-navbar',
    templateUrl: './navbar.component.html',
    styleUrls: ['./navbar.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class NavbarComponent implements OnDestroy {
    private _routingHistory: string[] = [];
    private _navigationSub: Subscription;

    public get displayBackArrow(): boolean {
        return this._router.url !== '/home' && this._router.url !== '/';
    }

    public get logoNavigationUrl(): string {
        return this._authService.isUserAuthenticated ? '/home' : '/';
    }

    public get backText(): string {
        return this._languageService.languageResouce.back;
    }

    constructor(
        private _router: Router,
        private _location: Location,
        private _authService: AuthService,
        private _languageService: LanguageService
    ) {
        this._navigationSub = this._router.events.subscribe((event) => {
            if (event instanceof NavigationEnd) {
                this._routingHistory.push(event.urlAfterRedirects);
            }
        });
    }

    ngOnDestroy(): void {
        this._navigationSub.unsubscribe();
    }

    public navigateBack() {
        this._routingHistory.pop();
        if (this._routingHistory.length > 0) {
            this._location.back();
        } else {
            this._router.navigateByUrl('/home');
        }
    }

    public navigateToSearch(term: string) {
        this._router.navigateByUrl(`search/${term}`);
    }
}

