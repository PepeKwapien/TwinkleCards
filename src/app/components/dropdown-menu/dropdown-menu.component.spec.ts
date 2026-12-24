import { TestBed } from '@angular/core/testing';
import { SharedModule } from 'src/app/modules/shared/shared.module';
import { DropdownMenuComponent } from './dropdown-menu.component';

describe('DropdownMenuComponent', () => {
    it('emits the clicked option and marks it as selected', () => {
        TestBed.configureTestingModule({ imports: [SharedModule] });
        const fixture = TestBed.createComponent<DropdownMenuComponent<string>>(DropdownMenuComponent);
        const component = fixture.componentInstance;
        component.properties = {
            mainButton: 'Menu',
            options: [
                { display: 'A', emitValue: 'a' },
                { display: 'B', emitValue: 'b' }
            ],
            showArrow: false,
            selectBehavior: { initValue: 0 }
        };
        const emitted: string[] = [];
        component.optionClicked.subscribe((value) => emitted.push(value));
        fixture.detectChanges();
        expect(component.isOptionSelected(0)).toBeTrue();

        fixture.nativeElement.querySelectorAll('.dropdown-menu-option')[1].click();

        expect(emitted).toEqual(['b']);
        expect(component.isOptionSelected(1)).toBeTrue();
    });
});
