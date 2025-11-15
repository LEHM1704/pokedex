import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-admin-sidebar',
  standalone: false,
  templateUrl: './admin-sidebar.html',
  styleUrl: './admin-sidebar.scss',
})
export class AdminSidebar {
  sidebarVisible: boolean = false;
  constructor(private router: Router) {}

  logout() {
    console.log('Cerrando sesión...');
    this.sidebarVisible = false;
    // Borramos TODOS los datos de sesión guardados
    localStorage.removeItem('token');
    localStorage.removeItem('user_name');
    localStorage.removeItem('user_rol');
    localStorage.removeItem('store_id');

    // Redirigimos al usuario a la página de login
    this.router.navigate(['/login']);
  }
}
