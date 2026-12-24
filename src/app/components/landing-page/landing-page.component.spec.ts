import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { createFirebaseFakes } from 'src/app/testing/firebase-fakes';
import { LandingPageComponent } from './landing-page.component';

describe('LandingPageComponent', () => {
    it('renders every section', () => {
        TestBed.configureTestingModule({
            declarations: [LandingPageComponent],
            imports: [RouterTestingModule],
            providers: createFirebaseFakes(null).providers
        });
        const fixture = TestBed.createComponent(LandingPageComponent);
        fixture.detectChanges();

        const sections = fixture.componentInstance.landingPageComponents;
        expect(sections.length).toBeGreaterThan(0);
        expect(fixture.nativeElement.querySelectorAll('.landing-page-container').length).toBe(sections.length);
    });
});
