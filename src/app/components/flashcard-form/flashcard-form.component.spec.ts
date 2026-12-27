import { FormControl, FormGroup, Validators } from '@angular/forms';
import { LanguageService } from 'src/app/services/language/language.service';
import { FlashcardFormComponent } from './flashcard-form.component';

describe('FlashcardFormComponent', () => {
    it('reports whether the hidden side is invalid', () => {
        const component = new FlashcardFormComponent(new LanguageService());
        component.formGroup = new FormGroup({
            frontside: new FormGroup({ term: new FormControl('filled', Validators.required) }),
            backside: new FormGroup({ definition: new FormControl('', Validators.required) })
        });

        expect(component.isOtherSideInvalid).toBeTrue();
        component.flip();
        expect(component.isOtherSideInvalid).toBeFalse();
    });
});
