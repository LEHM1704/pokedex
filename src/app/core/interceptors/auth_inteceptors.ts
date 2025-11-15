import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpParams, // <-- Asegúrate de que HttpParams esté importado
} from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor() {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    // 1. Si es la petición de Login, la dejamos pasar sin tocarla
    if (request.url.includes('/public/rest/common/login')) {
      return next.handle(request);
    }

    // 2. Para todas las demás peticiones, tomamos el token y el store_id
    const token = localStorage.getItem('token') || '';
    const store_id = '1'; // Forzamos '1' como descubrimos

    // --- ¡ESTA ES LA CORRECCIÓN! ---

    // 3. Obtenemos los parámetros QUE YA EXISTEN en la petición
    //    (ej. el 'category_id' que puso el ProductosService)
    let newParams = request.params;

    // 4. AÑADIMOS los nuevos parámetros
    newParams = newParams.set('token', token);
    newParams = newParams.set('store_id', store_id);

    // 5. Clonamos la petición USANDO LOS PARÁMETROS COMBINADOS
    const modifiedRequest = request.clone({
      params: newParams,
    });

    // 6. Enviamos la petición MODIFICADA
    return next.handle(modifiedRequest);
  }
}
