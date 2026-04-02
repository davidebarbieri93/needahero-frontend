import { Component, input, computed } from '@angular/core';

@Component({
  selector: 'app-badge',
  standalone: true,
  template: `<span class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium" [class]="variantClass()">{{ label() }}</span>`,
})
export class BadgeComponent {
  readonly label = input('');
  readonly variant = input<'default' | 'success' | 'warning' | 'danger' | 'info'>('default');

  readonly variantClass = computed(() => {
    switch (this.variant()) {
      case 'success': return 'bg-green-100 text-green-800';
      case 'warning': return 'bg-yellow-100 text-yellow-800';
      case 'danger': return 'bg-red-100 text-red-800';
      case 'info': return 'bg-blue-100 text-blue-800';
      default: return 'bg-muted text-muted-foreground';
    }
  });
}
