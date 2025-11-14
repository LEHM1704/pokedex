import { Component } from '@angular/core';
import { LoginInterface } from './models/login.interface';
import { MessageService } from 'primeng/api';
import { RegisterInterface } from './models/register.interface';
import { NgForm } from '@angular/forms';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  public loginData: LoginInterface = {
    email: '',
    password: '',
  };

  public isRegisterView = false;

  public registerData: RegisterInterface = {
    email: '',
    password: '',
    confirmPassword: '',
  };

  constructor(private messageService: MessageService) {}

  onLogin(form: NgForm) {
    if (!this.loginData.email || !this.loginData.password) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Campos Incompletos',
        detail: 'Por favor, ingrese un email y contraseña válidos.',
        life: 3000,
      });

      return;
    }

    console.log('Formulario válido, iniciando sesión:', this.loginData);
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
