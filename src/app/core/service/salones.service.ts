import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Salon } from '../models/salon.interface';
import { Mesa } from '../models/mesa.interface';
import { map } from 'rxjs/operators';
import { HttpClient, HttpParams } from '@angular/common/http';

// --- INTERFACES DE API (Respuestas crudas) ---
// Estas interfaces coinciden con lo que la API REAL envía (strings, 'tablee_', etc.)

interface ApiResponse<T> {
  tipo: '1' | string;
  mensajes: string[];
  data: T;
}

interface ApiSalon {
  lounge_id: string;
  store_id: string;
  lounge_name: string;
  lounge_state: 'A' | '1' | '0';
  cantidad_mesas: number | string;
}

// Interfaz corregida basándonos en tu 'console.log'
interface ApiMesa {
  tablee_id: string; // Doble 'e'
  lounge_id: string;
  tablee_name: string; // Doble 'e'
  tablee_state: string | null | undefined;
  tablee_numberorders?: string;
  tablee_mozo?: string;
}

// --- SERVICIO ---

@Injectable({
  providedIn: 'root',
})
export class SalonesService {
  // URL base de la API (sin /public o /api)
  private apiUrl = 'http://pidemesa.orealy.xyz:81/api/rest';

  constructor(private http: HttpClient) {}

  // --- MÉTODOS CRUD: SALONES ---

  /** [API REAL] Obtiene la lista de todos los salones. */
  getSalones(): Observable<Salon[]> {
    const url = `${this.apiUrl}/lounge/getLounges`;
    // Esta API espera POST (con body nulo) para obtener datos.
    return this.http
      .post<ApiResponse<ApiSalon[]>>(url, null)
      .pipe(map((response) => response.data.map((apiSalon) => this.traducirApiSalon(apiSalon))));
  }

  /** [API REAL] Crea un nuevo salón. */
  crearSalon(nombre: string, cantidadMesas: number): Observable<Salon> {
    const url = `${this.apiUrl}/lounge/lounge`;
    const body = {
      lounge_name: nombre,
      cantidad_mesas: cantidadMesas,
      lounge_state: '1',
      store_id: localStorage.getItem('store_id') || '1',
    };
    // Devuelve el salón traducido para el toast
    return this.http
      .post<ApiResponse<ApiSalon>>(url, body)
      .pipe(map((response) => this.traducirApiSalon(response.data)));
  }

  /** [API REAL] Actualiza un salón existente. */
  actualizarSalon(id: number, nombre: string, cantidadMesas: number): Observable<Salon> {
    const url = `${this.apiUrl}/lounge/lounge`;
    const body = {
      lounge_id: id,
      lounge_name: nombre,
      cantidad_mesas: cantidadMesas,
      store_id: localStorage.getItem('store_id') || '1',
    };
    // Devuelve el salón traducido para el toast
    return this.http
      .put<ApiResponse<ApiSalon>>(url, body)
      .pipe(map((response) => this.traducirApiSalon(response.data)));
  }

  /** [API REAL] Cambia el estado (activo/inactivo) de un salón. */
  toggleEstadoSalon(id: number, estadoActual: boolean): Observable<Salon> {
    const url = `${this.apiUrl}/lounge/lounge`;
    const nuevoEstadoApi = estadoActual ? '0' : '1';
    const body = {
      lounge_id: id,
      lounge_state: nuevoEstadoApi,
      store_id: localStorage.getItem('store_id') || '1',
    };
    // Devuelve el salón traducido para el toast
    return this.http
      .put<ApiResponse<ApiSalon>>(url, body)
      .pipe(map((response) => this.traducirApiSalon(response.data)));
  }

  // --- MÉTODOS CRUD: MESAS ---

  /** [API REAL] Obtiene todas las mesas de un salón específico. */
  getMesasPorSalon(salonId: number): Observable<Mesa[]> {
    const url = `${this.apiUrl}/tablee/getTableeByLoungeId/${salonId}/1`;

    // Esta API usa GET (y el interceptor añade los params de auth)
    return this.http.get<ApiResponse<ApiMesa[]>>(url).pipe(
      map((response) => {
        console.log('Respuesta CRUDA de la API de Mesas:', response.data); // Mantenemos el debug
        if (!response.data) {
          return []; // Guardia contra 'data: null'
        }
        // "Traducimos" la respuesta de la API a nuestra interfaz limpia
        return response.data.map((apiMesa) => this.traducirApiMesa(apiMesa));
      })
    );
  }

  /** [API REAL] Actualiza el nombre de una mesa específica. */
  actualizarMesa(mesaId: number, nuevoNombre: string, loungeId: number): Observable<any> {
    const url = `${this.apiUrl}/tablee/tablee`;

    // El error de SQL (WHERE tablee_id=NULL) nos probó que la API
    // espera 'table_id' (una 'e') en el body del PUT.
    const body = {
      tablee_id: mesaId, // <-- CORREGIDO (una 'e')
      tablee_name: nuevoNombre, // <-- CORREGIDO (una 'e')
      lounge_id: loungeId,
      store_id: localStorage.getItem('store_id') || '1',
    };

    return this.http.put<ApiResponse<any>>(url, body);
  }

  // --- HELPERS DE TRADUCCIÓN (¡Corregidos!) ---

  /** Convierte un objeto 'ApiSalon' (crudo) a nuestra interfaz 'Salon' (limpia) */
  private traducirApiSalon(apiSalon: any): Salon {
    if (!apiSalon) return {} as Salon; // Guardia por si 'data' es null
    return {
      id: Number(apiSalon.lounge_id),
      nombre: apiSalon.lounge_name,
      cantidadMesas: Number(apiSalon.cantidad_mesas),
      activo: apiSalon.lounge_state === 'A' || apiSalon.lounge_state === '1',
    };
  }

  /** Convierte un objeto 'ApiMesa' (crudo) a nuestra interfaz 'Mesa' (limpia) */
  private traducirApiMesa(apiMesa: any): Mesa {
    if (!apiMesa) return {} as Mesa;

    // ¡CORREGIDO! Usamos los nombres de tu console.log ('tablee_')
    return {
      id: Number(apiMesa.tablee_id),
      salonId: Number(apiMesa.lounge_id),
      nombre: apiMesa.tablee_name,
      estado: this.convertirEstadoMesa(apiMesa.tablee_state),
      pedidosActivos: Number(apiMesa.tablee_numberorders) || 0,
      meseroAsignado: apiMesa.tablee_mozo || 'Sin Asignar',
    };
  }

  /** Convierte los estados de la API ("1", "2", "0", null) a los nuestros. */
  private convertirEstadoMesa(
    estadoApi: string | null | undefined
  ): 'disponible' | 'ocupada' | 'mantenimiento' {
    // Guardia "a prueba de balas"
    if (!estadoApi) {
      return 'disponible';
    }

    // Lógica basada en tu JSON real ('tablee_state: "2"')
    switch (
      String(estadoApi) // Usamos String() para ser extra seguros
    ) {
      case '2':
        return 'ocupada';
      case '0':
        return 'mantenimiento';
      case '1':
      default:
        return 'disponible';
    }
  }
}
