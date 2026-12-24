import { ElementRef } from '@angular/core';
import { MatchHeightDirective } from './match-height.directive';

describe('MatchHeightDirective', () => {
    it('gives both elements the height of the taller one', () => {
        const [short, tall] = ['20px', '50px'].map((height) => {
            const element = document.createElement('div');
            element.innerHTML = `<div style="height: ${height}"></div>`;
            document.body.appendChild(element);
            return element;
        });
        const directive = new MatchHeightDirective(new ElementRef(short));
        directive.elementToMatchHeight = tall;

        directive.ngAfterContentChecked();

        expect([short.style.height, tall.style.height]).toEqual(['50px', '50px']);
        short.remove();
        tall.remove();
    });
});
