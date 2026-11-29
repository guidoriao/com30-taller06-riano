import { Component, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Observable, finalize } from 'rxjs';
import { Producto } from './producto';
import { MercadoService } from './mercado.service';

@Component({
  imports: [DecimalPipe, RouterLink],
  templateUrl: './lista.html',
  styleUrl: './mercado.css'
})
export class Lista {
  readonly servicio = inject(MercadoService);
  readonly consulta = signal('');
  readonly orden = signal(false);
  readonly listado = this.servicio.listar(this.consulta, this.orden);
  readonly productos = computed(() => {
    if (!this.listado.hasValue()) return [];
    const filas = this.listado.value().products.filter(p => !this.consulta() || p.category === 'groceries');
    const productos = this.servicio.combinar(filas, this.consulta());
    return this.orden() ? productos.sort((a, b) => b.price - a.price).slice(0, 3) : productos;
  });
  readonly ocupado = signal(false);
  readonly aviso = signal('');
  readonly fallo = signal('');
  readonly edicion = signal<Producto | null>(null);

  ejecutar<T extends { id: number }>(peticion: Observable<T>, accion: string, formulario?: HTMLFormElement) {
    if (this.ocupado()) return;
    this.ocupado.set(true);
    this.fallo.set('');
    this.aviso.set('Guardando…');
    peticion.pipe(finalize(() => this.ocupado.set(false))).subscribe({
      next: p => {
        this.aviso.set(accion + ' · Código ' + p.id);
        formulario?.reset();
        this.edicion.set(null);
      },
      error: error => {
        this.aviso.set('');
        this.fallo.set(error.message);
      }
    });
  }

  readonly reponer = computed(() => this.productos().filter(p => p.stock < 10).length);
}
