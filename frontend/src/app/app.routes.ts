import { Routes } from '@angular/router';
import { Etudiants } from './components/etudiants/etudiants';
import { PublicApi } from './components/public-api/public-api';

export const routes: Routes = [
  { path: '',            redirectTo: 'etudiants', pathMatch: 'full' },
  { path: 'etudiants',   component: Etudiants },
  { path: 'public-api',  component: PublicApi },
];
