import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoaderComponent } from 'src/app/components/loader/loader.component';
import { DropdownMenuComponent } from 'src/app/components/dropdown-menu/dropdown-menu.component';
import { SearchInputComponent } from 'src/app/components/search-input/search-input.component';
import { ReactiveFormsModule } from '@angular/forms';
import { FlashcardImportFieldComponent } from 'src/app/components/flashcard-import/flashcard-import-field/flashcard-import-field.component';

@NgModule({
    declarations: [LoaderComponent, DropdownMenuComponent, SearchInputComponent, FlashcardImportFieldComponent],
    imports: [CommonModule, ReactiveFormsModule],
    exports: [LoaderComponent, DropdownMenuComponent, SearchInputComponent, FlashcardImportFieldComponent]
})
export class SharedModule {}

