import { Component, computed, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { MercadoService } from './mercado.service';

@Component({
  imports: [DecimalPipe],
  templateUrl: './lista.html',
  styleUrl: './mercado.css'
})
export class Lista {
  readonly servicio = inject(MercadoService);
  readonly listado = this.servicio.listar();
  readonly productos = computed(() => this.listado.hasValue() ? this.listado.value().products : []);
  readonly reponer = computed(() => this.productos().filter(p => p.stock < 10).length);
}
