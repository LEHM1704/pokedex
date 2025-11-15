export interface Producto {
  id: number;
  categoriaId: number; // El "link" a la categoría
  nombre: string;
  descripcion: string;
  precio: number;
  stock: number;
  activo: boolean;
  // (Podríamos añadir 'imagenUrl', etc. más adelante)
}
