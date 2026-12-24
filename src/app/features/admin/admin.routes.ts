import { Routes } from '@angular/router';
import { adminAuthGuard } from '../../core/guards/admin-auth.guard';

export const ADMIN_ROUTES: Routes = [
  {
    path: 'login',
    title: 'Admin login | Wholecraft',
    loadComponent: () =>
      import('./admin-login.component').then((component) => component.AdminLoginComponent),
  },
  {
    path: '',
    loadComponent: () =>
      import('./admin-layout.component').then((component) => component.AdminLayoutComponent),
    canActivate: [adminAuthGuard],
    canActivateChild: [adminAuthGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'blogs',
        children: [
          {
            path: 'new',
            title: 'Create a blog post | Wholecraft Admin',
            loadComponent: () =>
              import('./admin-blog-editor.component').then((component) => component.AdminBlogEditorComponent),
          },
          {
            path: ':slug',
            children: [
              {
                path: 'edit',
                title: 'Edit blog post | Wholecraft Admin',
                loadComponent: () =>
                  import('./admin-blog-editor.component').then((component) => component.AdminBlogEditorComponent),
              },
            ],
          },
          {
            path: '',
            pathMatch: 'full',
            title: 'Blog posts | Wholecraft Admin',
            data: { page: 'blogs' },
            loadComponent: () =>
              import('./admin-page.component').then((component) => component.AdminPageComponent),
          },
        ],
      },
      {
        path: 'dashboard',
        title: 'Dashboard | Wholecraft Admin',
        data: { page: 'dashboard' },
        loadComponent: () =>
          import('./admin-page.component').then((component) => component.AdminPageComponent),
      },
      {
        path: 'projects',
        title: 'Projects | Wholecraft Admin',
        data: { page: 'projects' },
        loadComponent: () =>
          import('./admin-page.component').then((component) => component.AdminPageComponent),
      },
      {
        path: 'categories',
        title: 'Categories | Wholecraft Admin',
        data: { page: 'categories' },
        loadComponent: () =>
          import('./admin-page.component').then((component) => component.AdminPageComponent),
      },
      {
        path: 'tags',
        title: 'Tags | Wholecraft Admin',
        data: { page: 'tags' },
        loadComponent: () =>
          import('./admin-page.component').then((component) => component.AdminPageComponent),
      },
      {
        path: 'messages',
        title: 'Contact messages | Wholecraft Admin',
        data: { page: 'messages' },
        loadComponent: () =>
          import('./admin-page.component').then((component) => component.AdminPageComponent),
      },
      {
        path: 'media',
        title: 'Media library | Wholecraft Admin',
        data: { page: 'media' },
        loadComponent: () =>
          import('./admin-page.component').then((component) => component.AdminPageComponent),
      },
      {
        path: 'settings',
        title: 'Website settings | Wholecraft Admin',
        data: { page: 'settings' },
        loadComponent: () =>
          import('./admin-page.component').then((component) => component.AdminPageComponent),
      },
    ],
  },
];
