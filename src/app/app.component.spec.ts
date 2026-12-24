import { NO_ERRORS_SCHEMA } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
    it('renders the navbar, the guarded page and the modal', () => {
        TestBed.configureTestingModule({ declarations: [AppComponent], schemas: [NO_ERRORS_SCHEMA] });
        const element: HTMLElement = TestBed.createComponent(AppComponent).nativeElement;

        expect(element.querySelector('app-navbar')).not.toBeNull();
        expect(element.querySelector('app-user-loading-guard router-outlet')).not.toBeNull();
        expect(element.querySelector('app-modal-overlay')).not.toBeNull();
    });
});
