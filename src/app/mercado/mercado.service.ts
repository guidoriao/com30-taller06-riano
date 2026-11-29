import { HttpClient, HttpErrorResponse, HttpParams, httpResource } from '@angular/common/http';
import { Injectable, inject, Signal } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { Listado, Producto } from './producto';

const PRODUCTOS = 'https://dummyjson.com/products';

@Injectable({ providedIn: 'root' })
export class MercadoService {
  private readonly http = inject(HttpClient);

  porId(id: string) {
    return this.http.get<Producto>(PRODUCTOS + '/' + encodeURIComponent(id)).pipe(
      catchError(error => throwError(() => new Error(this.mensajeDe(error))))
    );
  }

  listar(consulta: Signal<string>, orden: Signal<boolean>) {
    return httpResource<Listado>(() => {
      const q = consulta();
      let params = new HttpParams().set('limit', orden() && !q ? 3 : 0);
      if (orden()) params = params.set('sortBy', 'price').set('order', 'desc');
      if (q) return { url: PRODUCTOS + '/search', params: params.set('q', q) };
      return { url: PRODUCTOS + '/category/groceries', params: params.set('select', 'title,price,stock') };
    });
  }

  mensajeDe(error: unknown): string {
    if (!(error instanceof HttpErrorResponse)) return 'No se pudo completar la petición.';
    if (error.status === 0) return 'Sin conexión con el servidor. Revisa la red y vuelve a intentar.';
    if (error.status >= 500) return 'El servidor no pudo responder (HTTP ' + error.status + '). Intenta de nuevo.';
    return 'HTTP ' + error.status + ' · ' + (error.error?.message || error.statusText);
  }
}
