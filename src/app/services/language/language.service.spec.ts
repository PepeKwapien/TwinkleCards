import { English } from 'src/app/language/english';
import { Polish } from 'src/app/language/polish';
import { LanguageService } from './language.service';

describe('LanguageService', () => {
    for (const [browserLanguage, resource] of [
        ['pl-PL', Polish],
        ['en-US', English],
        ['de-DE', English]
    ] as const) {
        it(`uses ${resource.name} for ${browserLanguage}`, () => {
            spyOnProperty(window.navigator, 'language').and.returnValue(browserLanguage);
            expect(new LanguageService().languageResouce).toBeInstanceOf(resource);
        });
    }
});
