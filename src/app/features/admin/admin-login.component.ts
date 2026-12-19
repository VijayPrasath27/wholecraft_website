import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { NgForm, FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AdminAuthService } from '../../core/services/admin-auth.service';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './admin-login.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminLoginComponent {
  readonly passwordVisible = signal(false);
  readonly submitAttempted = signal(false);
  readonly loading = signal(false);
  readonly loginMessage = signal('');

  constructor(
    private readonly auth: AdminAuthService,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
  ) {
    if (this.route.snapshot.queryParamMap.get('authError') === 'verification') {
      this.loginMessage.set('Admin access could not be verified. Check Supabase connectivity and ADMIN_USERS read policies.');
    }
  }

  async submitLogin(form: NgForm): Promise<void> {
    this.submitAttempted.set(true);
    if (!form.valid || this.loading()) return;

    this.loginMessage.set('');
    this.loading.set(true);
    try {
      await this.auth.signIn(String(form.value.email ?? ''), String(form.value.password ?? ''));
      const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
      const destination = returnUrl?.startsWith('/admin/') ? returnUrl : '/admin/dashboard';
      await this.router.navigateByUrl(destination);
    } catch (error) {
      this.loginMessage.set(
        error instanceof Error ? error.message : 'Sign-in failed. Check your credentials and try again.',
      );
    } finally {
      this.loading.set(false);
    }
  }
}
