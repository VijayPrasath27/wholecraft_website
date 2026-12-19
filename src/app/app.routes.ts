import { Routes } from '@angular/router';
import { HomePageComponent } from './home-page.component';
import { NotFoundPageComponent } from './features/not-found/not-found-page.component';

export const appRoutes: Routes = [
  {
    path: 'admin',
    loadChildren: () => import('./features/admin/admin.routes').then((routes) => routes.ADMIN_ROUTES),
  },
  {
    path: 'blog',
    loadComponent: () => import('./features/blog/blog-list.component').then((page) => page.BlogListComponent),
    title: 'Blogs | Wholecraft',
  },
  {
    path: 'blog/:slug',
    loadComponent: () =>
      import('./features/blog/blog-article.component').then((page) => page.BlogArticleComponent),
    title: 'Blog | Wholecraft',
  },
  {
    path: '',
    pathMatch: 'full',
    component: HomePageComponent,
    title: 'Wholecraft | Web design and engineering',
  },
  {
    path: '**',
    component: NotFoundPageComponent,
    title: 'Page not found | Wholecraft',
  },
];
