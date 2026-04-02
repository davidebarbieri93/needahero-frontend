import { Injectable, signal, DestroyRef, inject } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class BreakpointService {
  private readonly destroyRef = inject(DestroyRef);

  readonly isMobile = signal(false);
  readonly isTablet = signal(false);
  readonly isDesktop = signal(true);

  constructor() {
    if (typeof window === 'undefined') return;

    const desktop = window.matchMedia('(min-width: 1024px)');
    const tablet = window.matchMedia('(min-width: 768px)');

    const update = () => {
      this.isDesktop.set(desktop.matches);
      this.isTablet.set(!desktop.matches && tablet.matches);
      this.isMobile.set(!tablet.matches);
    };

    update();

    const desktopHandler = () => update();
    const tabletHandler = () => update();

    desktop.addEventListener('change', desktopHandler);
    tablet.addEventListener('change', tabletHandler);

    this.destroyRef.onDestroy(() => {
      desktop.removeEventListener('change', desktopHandler);
      tablet.removeEventListener('change', tabletHandler);
    });
  }
}
