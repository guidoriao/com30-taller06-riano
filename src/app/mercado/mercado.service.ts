import { HttpClient, HttpErrorResponse, HttpParams, httpResource } from '@angular/common/http';
import { Injectable, inject, signal, Signal } from '@angular/core';
import { catchError, throwError, Observable, of, tap } from 'rxjs';
import { Listado, Producto } from './producto';

const PRODUCTOS = 'https://dummyjson.com/products';

@Injectable({ providedIn: 'root' })
export class MercadoService {
  private readonly http = inject(HttpClient);

  private readonly cambios = signal(new Map<number, Producto | null>());
  private readonly creados = new Set<number>();

  private guardar(id: number, producto: Producto | null) {
    this.cambios.update(previos => new Map(previos).set(id, producto));
  }

  combinar(filas: Producto[], consulta: string) {
    const resultado = new Map(filas.map(p => [p.id, p]));
    for (const [id, p] of this.cambios()) {
      if (!p) resultado.delete(id);
      else if (resultado.has(id) || (this.creados.has(id) && p.title.toLowerCase().includes(consulta.toLowerCase()))) {
        resultado.set(id, p);
      }
    }
    return Array.from(resultado.values());
  }

  private procesar<T>(peticion: Observable<T>) {
    return peticion.pipe(catchError(error => throwError(() => new Error(this.mensajeDe(error)))));
  }

  crear(datos: Pick<Producto, 'title' | 'price' | 'stock'>) {
    return this.procesar(this.http.post<Producto>(PRODUCTOS + '/add', { ...datos, category: 'groceries' }))
      .pipe(tap(p => {
        this.creados.add(p.id);
        this.guardar(p.id, { ...datos, category: 'groceries', ...p });
      }));
  }

  cambiar(id: number, datos: Pick<Producto, 'stock' | 'price'>) {
    return this.procesar(this.http.patch<Producto>(PRODUCTOS + '/' + id, datos))
      .pipe(tap(p => this.guardar(p.id, p)));
  }

  eliminar(id: number) {
    return this.procesar(this.http.delete<Producto & { isDeleted: boolean }>(PRODUCTOS + '/' + id))
      .pipe(tap(p => { if (p.isDeleted) this.guardar(p.id, null); }));
  }

  porId(id: string) {
    if (this.cambios().has(Number(id))) {
      const local = this.cambios().get(Number(id));
      return local ? of(local) : throwError(() => new Error('Producto eliminado en esta sesión.'));
    }
    return this.http.get<Producto>(PRODUCTOS + '/' + encodeURIComponent(id)).pipe(
      catchError(error => throwError(() => new Error(this.mensajeDe(error))))
    );
  }

  listar(consulta: Signal<string>, orden: Signal<boolean>) {
    return httpResource<Listado>(() => {
      const q = consulta();
      let params = new HttpParams().set('limit', orden() && !q && !this.cambios().size ? 3 : 0);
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
