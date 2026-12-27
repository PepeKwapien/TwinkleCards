import { isFlipClick } from './flip.helper';

describe('isFlipClick', () => {
    let card: HTMLElement;

    beforeEach(() => {
        card = document.createElement('div');
        card.innerHTML = '<button class="flip-card-trigger"></button><p>text</p><button class="edit"><span></span></button>';
        document.body.appendChild(card);
    });

    afterEach(() => {
        window.getSelection()?.removeAllRanges();
        card.remove();
    });

    const clickOn = (selector: string) => isFlipClick({ target: card.querySelector(selector) } as unknown as Event);

    it('accepts the card and its keyboard trigger, but not its other buttons', () => {
        expect(clickOn('p')).toBeTrue();
        expect(clickOn('.flip-card-trigger')).toBeTrue();
        expect(clickOn('.edit span')).toBeFalse();
    });

    it('ignores a click that ends a text selection', () => {
        window.getSelection()?.selectAllChildren(card.querySelector('p')!);

        expect(clickOn('p')).toBeFalse();
    });
});
