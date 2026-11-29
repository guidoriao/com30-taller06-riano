export interface Producto {
  id: number;
  title: string;
  price: number;
  stock: number;
  category?: string;
}
export interface Listado {
  products: Producto[];
  total: number;
}
