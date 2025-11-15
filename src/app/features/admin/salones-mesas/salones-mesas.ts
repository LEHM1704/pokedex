import { Component, OnInit } from '@angular/core';
import { SalonesService } from '../../../core/service/salones.service';
import { Mesa } from '../../../core/models/mesa.interface';
import { Salon } from '../../../core/models/salon.interface';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-salones-mesas',
  standalone: false,
  templateUrl: './salones-mesas.html',
  styleUrl: './salones-mesas.scss',
  providers: [MessageService], // Si no lo provees de forma global
})
export class SalonesMesas implements OnInit {
  // --- 1. PROPIEDADES DE ESTADO Y VISTA ---
  public vistaActual: 'salones' | 'mesas' = 'salones';
  public salonSeleccionado: Salon | null = null;

  // --- 2. LISTAS DE DATOS ---
  public salones: Salon[] = [];
  public mesas: Mesa[] = [];

  // --- 3. BÚSQUEDA Y FILTRO ---
  public terminoBusqueda: string = '';

  public get salonesFiltrados(): Salon[] {
    if (!this.terminoBusqueda || this.terminoBusqueda.trim() === '') {
      return this.salones;
    }
    return this.salones.filter((salon) =>
      salon.nombre.toLowerCase().includes(this.terminoBusqueda.toLowerCase())
    );
  }

  // --- 4. ESTADO DE MODALES (SALONES) ---
  public displayModalCrear: boolean = false;
  public cantidadMesasCrear: number = 0;
  public nombreNuevoSalon: string = ''; // <-- Esta variable usaremos

  public displayModalEditar: boolean = false;
  public cantidadMesasEditar: number = 0;
  public nombreSalonEditar: string = ''; // <-- Esta variable usaremos
  public salonAEditar: Salon | null = null;

  // --- 5. ESTADO DE MODALES (MESAS) ---
  public displayModalEditarMesa: boolean = false;
  public mesaAEditar: Mesa | null = null;
  public nombreMesaEditar: string = '';

  // --- 6. CICLO DE VIDA Y CONSTRUCTOR ---
  constructor(private salonesService: SalonesService, private messageService: MessageService) {}

  ngOnInit(): void {
    this.cargarSalones();
  }

  // --- 7. LÓGICA DE CARGA DE DATOS Y NAVEGACIÓN ---
  // (Sin cambios)
  public cargarSalones(): void {
    this.salonesService.getSalones().subscribe({
      next: (data) => {
        this.salones = data;
      },
      error: (err) => {
        console.error('Error cargando salones:', err);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudieron cargar los salones.',
        });
      },
    });
  }
  public cargarMesas(): void {
    if (this.salonSeleccionado) {
      this.salonesService.getMesasPorSalon(this.salonSeleccionado.id).subscribe({
        next: (data) => {
          this.mesas = data;
        },
        error: (err) => {
          console.error('Error cargando mesas:', err);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudieron cargar las mesas.',
          });
        },
      });
    }
  }
  public seleccionarSalon(salon: Salon): void {
    this.salonSeleccionado = salon;
    this.vistaActual = 'mesas';
    this.cargarMesas();
  }
  public volverASalones(): void {
    this.vistaActual = 'salones';
    this.salonSeleccionado = null;
    this.mesas = [];
  }

  // --- 8. MÉTODOS CRUD: SALONES ---

  public abrirModalCrear(): void {
    this.nombreNuevoSalon = '';
    this.cantidadMesasCrear = 0;
    this.displayModalCrear = true;
  }
  public cerrarModalCrear(): void {
    this.displayModalCrear = false;
  }

  public guardarSalon(): void {
    if (!this.nombreNuevoSalon || this.cantidadMesasCrear <= 0) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Datos incompletos',
        detail: 'Debe ingresar un nombre y al menos 1 mesa.',
      });
      return;
    }

    this.salonesService.crearSalon(this.nombreNuevoSalon, this.cantidadMesasCrear).subscribe({
      // ¡CAMBIO 1! No esperamos 'nuevoSalon' en la respuesta
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Éxito',
          // ¡CAMBIO 2! Usamos la variable del formulario
          detail: `Salón "${this.nombreNuevoSalon}" creado.`,
        });
        this.cargarSalones();
        this.cerrarModalCrear();
      },
      error: (err) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo crear el salón.',
        });
      },
    });
  }

  public abrirModalEditar(salon: Salon): void {
    this.salonAEditar = salon;
    this.nombreSalonEditar = salon.nombre;
    this.cantidadMesasEditar = salon.cantidadMesas;
    this.displayModalEditar = true;
  }
  public cerrarModalEditar(): void {
    this.displayModalEditar = false;
    this.salonAEditar = null;
  }

  public actualizarSalonGuardar(): void {
    if (!this.nombreSalonEditar || this.cantidadMesasEditar <= 0 || !this.salonAEditar) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Datos incompletos',
        detail: 'Debe ingresar un nombre y al menos 1 mesa.',
      });
      return;
    }

    const id = this.salonAEditar.id;
    this.salonesService
      .actualizarSalon(id, this.nombreSalonEditar, this.cantidadMesasEditar)
      .subscribe({
        // ¡CAMBIO 3! No esperamos 'salonActualizado'
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Éxito',
            // ¡CAMBIO 4! Usamos la variable del formulario
            detail: `Salón "${this.nombreSalonEditar}" actualizado.`,
          });
          this.cargarSalones();
          this.cerrarModalEditar();
        },
        error: (err) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudo actualizar el salón.',
          });
        },
      });
  }

  public toggleEstado(salon: Salon): void {
    this.salonesService.toggleEstadoSalon(salon.id, salon.activo).subscribe({
      // ¡CAMBIO 5! No esperamos 'salonActualizado'
      next: () => {
        const nuevoEstado = salon.activo ? 'inactivado' : 'activado';
        this.messageService.add({
          severity: 'info',
          summary: 'Actualizado',
          // ¡CAMBIO 6! Usamos el nombre del salón que ya teníamos
          detail: `Salón "${salon.nombre}" ${nuevoEstado}.`,
        });
        this.cargarSalones();
      },
      error: (err) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo cambiar el estado.',
        });
      },
    });
  }

  // --- 9. MÉTODOS CRUD: MESAS (Sin cambios) ---
  public abrirModalEditarMesa(mesa: Mesa): void {
    this.mesaAEditar = mesa;
    this.nombreMesaEditar = mesa.nombre;
    this.displayModalEditarMesa = true;
  }
  public cerrarModalEditarMesa(): void {
    this.displayModalEditarMesa = false;
    this.mesaAEditar = null;
  }
  public guardarMesaEditada(): void {
    if (!this.nombreMesaEditar || !this.mesaAEditar || !this.mesaAEditar.id) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Error',
        detail: 'No se ha seleccionado ninguna mesa o el nombre está vacío.',
      });
      return;
    }
    this.salonesService
      .actualizarMesa(this.mesaAEditar.id, this.nombreMesaEditar, this.mesaAEditar.salonId)
      .subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Éxito',
            detail: 'Mesa actualizada.',
          });
          this.cargarMesas();
          this.cerrarModalEditarMesa();
        },
        error: (err) => {
          console.error('Error al actualizar la mesa:', err);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudo actualizar la mesa. Revise la consola.',
          });
        },
      });
  }

  // --- 10. MÉTODOS HELPERS (Utilidades) (Sin cambios) ---
  public incrementar(tipo: 'crear' | 'editar'): void {
    if (tipo === 'crear') {
      this.cantidadMesasCrear++;
    } else {
      this.cantidadMesasEditar++;
    }
  }
  public decrementar(tipo: 'crear' | 'editar'): void {
    if (tipo === 'crear' && this.cantidadMesasCrear > 0) {
      this.cantidadMesasCrear--;
    } else if (tipo === 'editar' && this.cantidadMesasEditar > 0) {
      this.cantidadMesasEditar--;
    }
  }
  public getEstadoClass(estado: 'disponible' | 'ocupada' | 'mantenimiento'): string {
    switch (estado) {
      case 'disponible':
        return 'text-green-600 bg-green-100';
      case 'ocupada':
        return 'text-orange-600 bg-orange-100';
      case 'mantenimiento':
        return 'text-gray-600 bg-gray-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  }
}
