/** A click anywhere on a card flips it, unless it hit one of the card's own buttons or ended a text selection. */
export function isFlipClick($event: Event): boolean {
    const button = ($event.target as Element).closest('button');

    if (button) {
        return button.classList.contains('flip-card-trigger');
    }

    return !window.getSelection()?.toString();
}
