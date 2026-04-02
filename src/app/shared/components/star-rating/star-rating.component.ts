import { Component, input, output, computed } from '@angular/core';

@Component({
  selector: 'app-star-rating',
  standalone: true,
  template: `
    <div class="flex items-center gap-0.5">
      @for (star of stars(); track star) {
        <button
          type="button"
          [disabled]="readonly()"
          (click)="!readonly() && setRating(star)"
          (mouseenter)="!readonly() && (hoveredStar = star)"
          (mouseleave)="!readonly() && (hoveredStar = 0)"
          class="transition-colors disabled:cursor-default"
          [class]="starClass(star)">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" [class.h-4]="size() === 'sm'" [class.w-4]="size() === 'sm'" [class.h-6]="size() === 'lg'" [class.w-6]="size() === 'lg'"
               viewBox="0 0 24 24" [attr.fill]="isFilled(star) ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
          </svg>
        </button>
      }
      @if (showValue()) {
        <span class="ml-1 text-sm text-muted-foreground">{{ displayValue() }}</span>
      }
    </div>
  `,
})
export class StarRatingComponent {
  readonly value = input(0);
  readonly readonly = input(true);
  readonly size = input<'sm' | 'md' | 'lg'>('md');
  readonly showValue = input(false);
  readonly ratingChange = output<number>();

  hoveredStar = 0;

  readonly stars = computed(() => [1, 2, 3, 4, 5]);
  readonly displayValue = computed(() => this.value().toFixed(1));

  isFilled(star: number): boolean {
    const activeValue = this.hoveredStar || this.value();
    return star <= activeValue;
  }

  starClass(star: number): string {
    return this.isFilled(star) ? 'text-accent' : 'text-muted-foreground/30';
  }

  setRating(star: number): void {
    this.ratingChange.emit(star);
  }
}
