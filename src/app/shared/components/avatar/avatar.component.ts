import { Component, input, computed } from '@angular/core';

@Component({
  selector: 'app-avatar',
  standalone: true,
  template: `
    @if (src()) {
      <img [src]="src()" [alt]="name()" class="rounded-full object-cover" [class]="sizeClass()" />
    } @else {
      <div class="rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold" [class]="sizeClass()">
        {{ initials() }}
      </div>
    }
  `,
})
export class AvatarComponent {
  readonly src = input<string | undefined>();
  readonly name = input('');
  readonly size = input<'sm' | 'md' | 'lg'>('md');

  readonly initials = computed(() => {
    const parts = this.name().split(' ');
    return parts.map(p => p[0] || '').join('').toUpperCase().slice(0, 2);
  });

  readonly sizeClass = computed(() => {
    switch (this.size()) {
      case 'sm': return 'h-8 w-8 text-xs';
      case 'lg': return 'h-16 w-16 text-lg';
      default: return 'h-10 w-10 text-sm';
    }
  });
}
