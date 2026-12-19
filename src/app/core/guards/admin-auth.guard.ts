import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AdminAuthService } from '../services/admin-auth.service';

export const adminAuthGuard: CanActivateFn = async (_route, state) => {
  const auth = inject(AdminAuthService);
  const router = inject(Router);

  try {
    if (await auth.isAuthorized()) return true;
    return router.createUrlTree(['/admin/login'], {
      queryParams: { returnUrl: state.url },
    });
  } catch (error) {
    console.error('Unable to verify admin access with Supabase.', error);
    return router.createUrlTree(['/admin/login'], {
      queryParams: { returnUrl: state.url, authError: 'verification' },
    });
  }
};
