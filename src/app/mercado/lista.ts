import { Component, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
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
    return this.orden() ? filas.slice(0, 3) : filas;
  });
  readonly reponer = computed(() => this.productos().filter(p => p.stock < 10).length);
}
