import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { LoginResponse } from '../models/login-response.interface';
import { Observable } from 'rxjs';
import { LoginRequest } from '../models/login-request.interface';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private baseUrl = 'http://pidemesa.orealy.xyz:81';
  constructor(private http: HttpClient) {}

  login(credenciales: LoginRequest): Observable<LoginResponse> {
    // Mañana confirmamos la ruta exacta (ej. /login, /api/auth/token)
    const loginUrl = `${this.baseUrl}/public/rest/common/login`;
    return this.http.post<LoginResponse>(loginUrl, credenciales);
  }
}
