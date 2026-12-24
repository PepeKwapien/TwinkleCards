import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { SharedModule } from 'src/app/modules/shared/shared.module';
import { SearchInputComponent } from './search-input.component';

describe('SearchInputComponent', () => {
    it('emits only the last value after typing stops', fakeAsync(() => {
        TestBed.configureTestingModule({ imports: [SharedModule] });
        const fixture = TestBed.createComponent(SearchInputComponent);
        const emitted: string[] = [];
        fixture.componentInstance.searchTerm.subscribe((value) => emitted.push(value));
        fixture.detectChanges();

        fixture.componentInstance.formControl.setValue('c');
        tick(100);
        fixture.componentInstance.formControl.setValue('cat');
        tick(300);

        expect(emitted).toEqual(['cat']);
    }));
});
