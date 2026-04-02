import { Component, input } from '@angular/core';

@Component({
  selector: 'app-price-display',
  standalone: true,
  template: `
    @if (min() !== undefined && max() !== undefined && min() !== max()) {
      <span class="font-semibold text-foreground">&euro;{{ min() }} - &euro;{{ max() }}</span>
    } @else if (max() !== undefined) {
      <span class="font-semibold text-foreground">&euro;{{ max() }}</span>
    } @else if (min() !== undefined) {
      <span class="font-semibold text-foreground">From &euro;{{ min() }}</span>
    } @else {
      <span class="text-muted-foreground">Price TBD</span>
    }
  `,
})
export class PriceDisplayComponent {
  readonly min = input<number | undefined>();
  readonly max = input<number | undefined>();
}
