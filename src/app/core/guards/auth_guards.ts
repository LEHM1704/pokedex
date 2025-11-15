import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

/**
 * Este es un Guardián de Ruta funcional.
 * Se ejecutará cada vez que alguien intente acceder a una ruta protegida.
 */
export const authGuard: CanActivateFn = (route, state) => {
  // Inyectamos el Router para poder redirigir
  const router = inject(Router);

  // 1. Revisa si el token existe en el localStorage
  const token = localStorage.getItem('token');

  if (token) {
    // 2. Si el token existe, el usuario está logueado.
    // Permitimos el acceso.
    return true;
  } else {
    // 3. Si NO hay token, el usuario no está logueado.
    // Lo redirigimos al login y bloqueamos el acceso.
    console.warn('Acceso denegado: Usuario no autenticado. Redirigiendo al login.');
    router.navigate(['/login']);
    return false;
  }
};
