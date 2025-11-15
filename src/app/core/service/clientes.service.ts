import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Cliente } from '../models/cliente.interface';
import { map } from 'rxjs/operators';
import { HttpClient, HttpParams } from '@angular/common/http';

// --- INTERFACES DE API (Respuestas crudas del PDF) ---
interface ApiResponse<T> {
  tipo: '1' | string;
  mensajes: string[];
  data: T;
}

// Interfaz que coincide con la respuesta de la API (página 14 del PDF)
interface ApiCliente {
  customer_id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  customer_address: string;
  customer_country: string;
  customer_typedocument: string; // "1" = DNI, "2" = RUC
  customer_numberdocument: string;
  customer_birthdate?: string;
  customer_state: string; // "1" = Activo, "0" = Inactivo
}

@Injectable({
  providedIn: 'root',
})
export class ClientesService {
  private apiUrl = 'http://pidemesa.orealy.xyz:81/api/rest/customer';

  constructor(private http: HttpClient) {}

  // --- MÉTODOS CRUD: CLIENTES ---

  /** [API REAL] Obtiene la lista de Clientes */
  getClientes(): Observable<Cliente[]> {
    const url = `${this.apiUrl}/getCustomers`;

    // El PDF dice que page: "-1" trae todos.
    const params = new HttpParams().set('page', '-1').set('perPage', '-1');

    // ¡CORREGIDO! Cambiamos http.get por http.post
    // Enviamos 'null' en el body, y los 'params' en la URL.
    // El Interceptor se encargará de añadir 'token' y 'store_id' a los params.
    return this.http
      .post<ApiResponse<ApiCliente[]>>(url, null, { params: params })
      .pipe(
        map((response) => response.data.map((apiCliente) => this.traducirApiCliente(apiCliente)))
      );
  }

  /** [API REAL] Crea un nuevo Cliente */
  crearCliente(cliente: Omit<Cliente, 'id' | 'activo'>): Observable<any> {
    const url = `${this.apiUrl}/customer`;

    // Traducimos de nuestra interfaz "limpia" al formato de la API
    const body = {
      customer_name: `${cliente.nombres} ${cliente.apellidos}`, // La API solo tiene un campo 'name'
      customer_email: cliente.email,
      customer_phone: cliente.telefono,
      customer_address: 'Dirección de prueba', // Campo requerido por la API
      customer_country: 'Perú', // Campo requerido por la API
      customer_typedocument: cliente.documento.length > 8 ? '2' : '1', // "1" DNI, "2" RUC
      customer_numberdocument: cliente.documento,
      customer_state: '1', // "1" es Activo
    };

    // Esta llamada (POST) ya era correcta.
    return this.http.post<ApiResponse<any>>(url, body);
  }

  /** [API REAL] Actualiza un Cliente */
  actualizarCliente(id: number, cambios: Partial<Cliente>): Observable<any> {
    const url = `${this.apiUrl}/customer`;

    const body = {
      customer_id: id.toString(),
      customer_name: `${cambios.nombres} ${cambios.apellidos}`,
      customer_email: cambios.email,
      customer_phone: cambios.telefono,
      customer_typedocument: cambios.documento ? (cambios.documento.length > 8 ? '2' : '1') : '1',
      customer_numberdocument: cambios.documento,
      customer_address: 'Dirección de prueba',
      customer_country: 'Perú',
      customer_state: '1',
    };

    // Esta llamada (PUT) es correcta según el PDF.
    return this.http.put<ApiResponse<any>>(url, body);
  }

  /** [API REAL] Cambia el estado (Activo/Inactivo) de un Cliente */
  toggleEstadoCliente(id: number, estadoActual: boolean): Observable<any> {
    const url = `${this.apiUrl}/customer`;
    const nuevoEstadoApi = estadoActual ? '0' : '1';

    const body = {
      customer_id: id.toString(),
      customer_state: nuevoEstadoApi,
      // (Si esto falla, la API podría esperar todos los campos, no solo el 'state')
      // Por ahora, lo dejamos así de simple.
    };

    return this.http.put<ApiResponse<any>>(url, body);
  }

  // --- HELPER DE TRADUCCIÓN ---

  /** Convierte la respuesta de la API a nuestra interfaz interna */
  private traducirApiCliente(apiCliente: ApiCliente): Cliente {
    const [nombres, ...apellidosArray] = (apiCliente.customer_name || '').split(' ');
    const apellidos = apellidosArray.join(' ');

    return {
      id: Number(apiCliente.customer_id),
      nombres: nombres,
      apellidos: apellidos,
      documento: apiCliente.customer_numberdocument,
      telefono: apiCliente.customer_phone,
      email: apiCliente.customer_email,
      activo: apiCliente.customer_state === '1',
    };
  }
}
