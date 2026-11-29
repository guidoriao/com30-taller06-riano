import { Component, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, EMPTY, switchMap } from 'rxjs';
import { MercadoService } from './mercado.service';
import { Producto } from './producto';

@Component({
  imports: [DecimalPipe, RouterLink],
  styleUrl: './mercado.css',
  template: `
    <a routerLink="/mercado">Volver al mercado</a>
    <h2>Detalle del producto</h2>
    @if (cargando()) { <p role="status">Cargando…</p> }
    @else if (error()) { <p role="alert">{{ error() }}</p> }
    @else if (producto(); as p) {
      <h3>{{ p.title }}</h3>
      <p>Código {{ p.id }} · Precio {{ p.price | number:'1.2-2' }} · Stock {{ p.stock }}</p>
      @if (p.stock < 10) { <strong>Reponer</strong> }
    }
  `
})
export class Detalle {
  readonly cargando = signal(true);
  readonly error = signal('');
  readonly producto = signal<Producto | null>(null);
  private readonly servicio = inject(MercadoService);

  constructor() {
    inject(ActivatedRoute).paramMap.pipe(
      switchMap(params => {
        this.cargando.set(true);
        this.error.set('');
        this.producto.set(null);
        return this.servicio.porId(params.get('id') ?? '').pipe(catchError(error => {
          this.error.set(error.message);
          this.cargando.set(false);
          return EMPTY;
        }));
      }),
      takeUntilDestroyed()
    ).subscribe(p => {
      if (p.category === 'groceries') this.producto.set(p);
      else this.error.set('Este producto no pertenece al mercado.');
      this.cargando.set(false);
    });
  }
}
