import { ComponentFixture } from '@angular/core/testing';

/** Chooses a file in the fixture's file field and waits until the page shows what was found in it. */
export async function chooseFile(fixture: ComponentFixture<unknown>, content: BlobPart, name = 'cards.csv'): Promise<void> {
    const element: HTMLElement = fixture.nativeElement;
    const input = element.querySelector<HTMLInputElement>('input[type=file]')!;
    const transfer = new DataTransfer();
    transfer.items.add(new File([content], name));
    input.files = transfer.files;
    input.dispatchEvent(new Event('change'));

    // Reading a file is not tracked by whenStable()
    do {
        await new Promise((resolve) => setTimeout(resolve));
        fixture.detectChanges();
    } while (!element.querySelector('.import-result')!.textContent!.trim());
}
