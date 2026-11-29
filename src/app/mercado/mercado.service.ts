import { HttpErrorResponse, httpResource } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Listado } from './producto';

const PRODUCTOS = 'https://dummyjson.com/products';

@Injectable({ providedIn: 'root' })
export class MercadoService {
  listar() {
    return httpResource<Listado>(() => ({
      url: PRODUCTOS + '/category/groceries',
      params: { limit: 0, select: 'title,price,stock' }
    }));
  }

  mensajeDe(error: unknown): string {
    if (!(error instanceof HttpErrorResponse)) return 'No se pudo completar la petición.';
    if (error.status === 0) return 'Sin conexión con el servidor. Revisa la red y vuelve a intentar.';
    if (error.status >= 500) return 'El servidor no pudo responder (HTTP ' + error.status + '). Intenta de nuevo.';
    return 'HTTP ' + error.status + ' · ' + (error.error?.message || error.statusText);
  }
}
