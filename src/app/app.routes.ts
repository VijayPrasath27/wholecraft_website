import { Routes } from '@angular/router';
import { HomePageComponent } from './home-page.component';
import { NotFoundPageComponent } from './features/not-found/not-found-page.component';

export const appRoutes: Routes = [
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
