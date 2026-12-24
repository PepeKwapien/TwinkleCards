import { NO_ERRORS_SCHEMA } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';
import { createFirebaseFakes } from 'src/app/testing/firebase-fakes';
import { NavbarComponent } from './navbar.component';

describe('NavbarComponent', () => {
    for (const [userId, url] of [
        ['owner', '/home'],
        [null, '/']
    ] as const) {
        it(`links the logo to ${url} when ${userId ? 'signed in' : 'signed out'}`, () => {
            TestBed.configureTestingModule({
                declarations: [NavbarComponent],
                imports: [NoopAnimationsModule, RouterTestingModule],
                providers: createFirebaseFakes(userId).providers,
                schemas: [NO_ERRORS_SCHEMA]
            });
            const fixture = TestBed.createComponent(NavbarComponent);
            fixture.detectChanges();

            expect(fixture.componentInstance.logoNavigationUrl).toBe(url);
            expect(fixture.nativeElement.textContent).toContain('TwinkleCards');
        });
    }
});
