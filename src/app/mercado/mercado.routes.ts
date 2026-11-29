import { Routes } from '@angular/router';
import { Detalle } from './detalle';
import { Lista } from './lista';

export const rutasMercado: Routes = [
  { path: '', component: Lista, title: 'Mercado' },
  { path: ':id', component: Detalle, title: 'Detalle del producto' }
];
