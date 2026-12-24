import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet, NavigationEnd } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { AdminAuthService } from '../../core/services/admin-auth.service';
import { ADMIN_NAV_ITEMS } from './admin-preview.data';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './admin-layout.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminLayoutComponent {
  private readonly auth = inject(AdminAuthService);
  readonly navItems = ADMIN_NAV_ITEMS;
  readonly sidebarCollapsed = signal(false);
  readonly mobileNavOpen = signal(false);
  readonly profileOpen = signal(false);
  readonly currentUrl = signal('/admin/dashboard');
  readonly logoutError = signal('');
  readonly adminUser = this.auth.adminUser;

  readonly currentTitle = computed(() => {
    const active = this.navItems.find(
      (item) => this.currentUrl() === item.path || this.currentUrl().startsWith(`${item.path}/`),
    );
    return active?.label ?? 'Dashboard';
  });

  constructor(private readonly router: Router) {
    this.currentUrl.set(this.router.url);
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .pipe(takeUntilDestroyed())
      .subscribe((event) => {
        this.currentUrl.set(event.urlAfterRedirects);
        this.mobileNavOpen.set(false);
        this.profileOpen.set(false);
      });
  }

  toggleSidebar(): void {
    this.sidebarCollapsed.update((collapsed) => !collapsed);
  }

  closeMobileNav(): void {
    this.mobileNavOpen.set(false);
  }

  async logout(): Promise<void> {
    try {
      await this.auth.signOut();
      await this.router.navigateByUrl('/admin/login');
    } catch (error) {
      this.logoutError.set(error instanceof Error ? error.message : 'Could not sign out.');
    }
  }
}
