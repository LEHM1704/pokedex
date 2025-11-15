import { Component } from '@angular/core';
import { LoginInterface } from '../models/login.interface';
import { MessageService } from 'primeng/api';
import { RegisterInterface } from '../models/register.interface';
import { NgForm } from '@angular/forms';
import { AuthService } from '../service/auth.service';
import { Route, Router } from '@angular/router';
import { LoginRequest } from '../models/login-request.interface';
import { LoginResponse } from '../models/login-response.interface';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  public registerData: RegisterInterface = {
    email: '',
    password: '',
    confirmPassword: '',
  };
  public loginData: LoginRequest = {
    user_email: '',
    user_password: '',
  };

  public isRegisterView = false;
  // ... (tu registerData)

  constructor(
    private messageService: MessageService,
    private authService: AuthService,
    private router: Router
  ) {}

  onLogin(form: NgForm) {
    if (form.invalid) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Campos Incompletos',
        detail: 'Por favor, ingrese un email y contraseña válidos.',
        life: 3000,
      });
      return;
    }

    this.authService.login(this.loginData).subscribe({
      next: (response: LoginResponse) => {
        // <-- Usamos la interfaz corregida
        // --- ¡ÉXITO ACTUALIZADO! ---
        console.log('Login exitoso!', response);

        // 1. Comprobación de seguridad (basado en la respuesta real)
        if (response.tipo !== '1' || !response.data || !response.data.token) {
          this.messageService.add({
            severity: 'error',
            summary: 'Respuesta inválida',
            detail: 'El servidor envió una respuesta inesperada.',
          });
          return;
        }

        // 2. ¡ACTUALIZADO! Extraemos los datos basándonos en la RESPUESTA REAL
        const token = response.data.token; // <-- ¡Este es el cambio clave!
        const userName = response.data.user_name;
        const userRol = response.data.user_rol;

        // 3. ¡ACTUALIZADO! Manejamos el 'null' de store_id
        // Si store_id es 'null', guardamos 'null' como string, o '0'.
        const storeId = response.data.store_id ? response.data.store_id.toString() : 'null';

        // 4. Guardamos en localStorage (como pedía el PDF)
        localStorage.setItem('token', token);
        localStorage.setItem('user_name', userName);
        localStorage.setItem('user_rol', userRol);
        localStorage.setItem('store_id', storeId);

        // 5. Redirigir al dashboard
        this.router.navigate(['/admin']);
      },

      error: (error) => {
        // --- ERROR ---
        console.error('Error en el login:', error);

        let detail = 'Error desconocido. Intente de nuevo.';
        if (error.status === 401) {
          detail = 'Credenciales inválidas. Revise su email o contraseña.';
        } else if (error.status === 400) {
          detail = 'Datos incorrectos. Revise los campos.';
        } else if (error.status === 500) {
          detail = 'Error interno del servidor.';
        }

        this.messageService.add({
          severity: 'error',
          summary: 'Error de Autenticación',
          detail: detail,
          life: 3000,
        });
      },
    });
  }
  onRegister(form: NgForm) {
    if (
      !this.registerData.email ||
      !this.registerData.password ||
      !this.registerData.confirmPassword
    ) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Campos Vacíos',
        detail: 'Por favor, complete todos los campos.',
        life: 3000,
      });
      return;
    }

    if (this.registerData.password !== this.registerData.confirmPassword) {
      this.messageService.add({
        severity: 'error',
        summary: 'Error de Contraseña',
        detail: 'Las contraseñas no coinciden.',
        life: 3000,
      });
      return;
    }
    console.log('Enviando datos de REGISTRO:', this.registerData);
  }

  cambioVista() {
    this.isRegisterView = !this.isRegisterView;
  }
}
