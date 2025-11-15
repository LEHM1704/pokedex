import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Categoria } from '../models/categoria.interface';
import { Producto } from '../models/producto.interface';
import { map } from 'rxjs/operators';
import { HttpClient, HttpParams } from '@angular/common/http';

// --- INTERFACES DE API ---
interface ApiResponse<T> {
  tipo: '1' | string;
  mensajes: string[];
  data: T;
}
interface ApiCategoria {
  category_id: string;
  category_name: string;
  category_state: string;
  category_categoryid: string;
}
interface ApiProducto {
  product_id: string;
  product_name: string;
  product_price: number;
  product_description: string;
  product_urlimage: string;
  product_state: string;
  product_stock: number;
  category_id: string;
}

// --- SERVICIO ---
@Injectable({
  providedIn: 'root',
})
export class ProductosService {
  private apiUrl = 'http://pidemesa.orealy.xyz:81/api/rest';

  constructor(private http: HttpClient) {}

  // --- MÉTODOS CRUD: CATEGORÍAS ---
  // (Sin cambios, ya funcionan)
  getCategorias(): Observable<Categoria[]> {
    const url = `${this.apiUrl}/category/getCategories`;
    return this.http
      .post<ApiResponse<ApiCategoria[]>>(url, null)
      .pipe(map((response) => response.data.map((apiCat) => this.traducirApiCategoria(apiCat))));
  }
  crearCategoria(nombre: string): Observable<any> {
    const url = `${this.apiUrl}/category/category`;
    const body = {
      category_name: nombre,
      category_categoryid: 0,
      category_urlimage: 'default.jpg',
      category_state: '1',
    };
    return this.http.post<ApiResponse<any>>(url, body);
  }
  actualizarCategoria(id: number, nombre: string): Observable<any> {
    const url = `${this.apiUrl}/category/category`;
    const body = {
      category_id: id,
      category_name: nombre,
      category_categoryid: 0,
      category_urlimage: 'default.jpg',
      category_state: '1',
    };
    return this.http.put<ApiResponse<any>>(url, body);
  }
  toggleEstadoCategoria(id: number, estadoActual: boolean): Observable<any> {
    const url = `${this.apiUrl}/category/category`;
    const nuevoEstadoApi = estadoActual ? '0' : '1';
    const body = {
      category_id: id,
      category_state: nuevoEstadoApi,
    };
    return this.http.put<ApiResponse<any>>(url, body);
  }

  // --- MÉTODOS CRUD: PRODUCTOS ---

  /** [API REAL] Obtiene Productos por Categoría */
  getProductosPorCategoria(categoriaId: number): Observable<Producto[]> {
    const url = `${this.apiUrl}/product/getProducts`;

    // --- ¡ESTE ES EL CAMBIO CLAVE! ---
    // El filtro de categoría va en el BODY de la petición POST.
    const body = {
      product_categoryid: categoriaId.toString(),
      // (Usamos 'product_categoryid' como en el PDF,
      // si no funciona, lo cambiamos a 'category_id')
    };

    // El Interceptor (que añade 'token' y 'store_id')
    // seguirá funcionando y los añadirá a la URL.
    return this.http.post<ApiResponse<ApiProducto[]>>(url, body).pipe(
      map((response) => {
        if (!response.data) {
          return [];
        }
        return response.data.map((apiProd) => this.traducirApiProducto(apiProd));
      })
    );
  }

  /** [API REAL] Crea un nuevo Producto */
  crearProducto(prod: Omit<Producto, 'id' | 'activo'>): Observable<any> {
    const url = `${this.apiUrl}/product/product`;
    const body = {
      product_name: prod.nombre,
      product_price: prod.precio,
      product_description: prod.descripcion,
      product_urlimage: 'default.jpg',
      product_state: '1',
      product_stock: prod.stock,
      product_needpreparation: '0',
      category_id: prod.categoriaId.toString(),
    };
    return this.http.post<ApiResponse<any>>(url, body);
  }

  /** [API REAL] Actualiza un Producto */
  actualizarProducto(id: number, prod: Partial<Producto>): Observable<any> {
    const url = `${this.apiUrl}/product/product`;
    const body = {
      product_id: id,
      product_name: prod.nombre,
      product_price: prod.precio,
      product_description: prod.descripcion,
      product_stock: prod.stock,
      category_id: prod.categoriaId?.toString(),
    };
    return this.http.put<ApiResponse<any>>(url, body);
  }

  /** [API REAL] Cambia el estado de un Producto */
  toggleEstadoProducto(id: number, estadoActual: boolean): Observable<any> {
    const url = `${this.apiUrl}/product/product`;
    const nuevoEstadoApi = estadoActual ? '0' : '1';
    const body = {
      product_id: id,
      product_state: nuevoEstadoApi,
    };
    return this.http.put<ApiResponse<any>>(url, body);
  }

  // --- HELPERS DE TRADUCCIÓN ---

  private traducirApiCategoria(apiCat: any): Categoria {
    if (!apiCat) return {} as Categoria;
    return {
      id: Number(apiCat.category_id),
      nombre: apiCat.category_name,
      activo:
        String(apiCat.category_state) === '1' ||
        String(apiCat.category_state).toLowerCase() === 'a',
    };
  }

  private traducirApiProducto(apiProd: any): Producto {
    if (!apiProd) return {} as Producto;
    return {
      id: Number(apiProd.product_id),
      categoriaId: Number(apiProd.category_id),
      nombre: apiProd.product_name,
      descripcion: apiProd.product_description,
      precio: Number(apiProd.product_price),
      stock: Number(apiProd.product_stock),
      activo:
        String(apiProd.product_state) === '1' ||
        String(apiProd.product_state).toLowerCase() === 'a',
    };
  }
}
