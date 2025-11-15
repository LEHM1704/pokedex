import { Component, OnInit } from '@angular/core';
import { ClientesService } from '../../../core/service/clientes.service';
import { Cliente } from '../../../core/models/cliente.interface';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-clientes-component',
  standalone: false,
  templateUrl: './clientes-component.html',
  styleUrl: './clientes-component.scss',
})
export class ClientesComponent implements OnInit {
  // --- 1. LISTA DE DATOS ---
  public clientes: Cliente[] = []; // La lista "master"

  // --- 2. BÚSQUEDA ---
  public terminoBusqueda: string = '';

  /**
   * Getter que filtra la lista de clientes dinámicamente
   * basado en el 'terminoBusqueda'.
   */
  public get clientesFiltrados(): Cliente[] {
    if (!this.terminoBusqueda) {
      return this.clientes;
    }
    const busquedaLower = this.terminoBusqueda.toLowerCase();
    return this.clientes.filter(
      (cliente) =>
        cliente.nombres.toLowerCase().includes(busquedaLower) ||
        cliente.apellidos.toLowerCase().includes(busquedaLower) ||
        cliente.documento.toLowerCase().includes(busquedaLower) ||
        cliente.email.toLowerCase().includes(busquedaLower)
    );
  }

  // --- 3. ESTADO DE MODAL ---
  public displayModal: boolean = false;
  public modoModal: 'crear' | 'editar' = 'crear';
  public clienteAEditar: Cliente | null = null;

  // --- Variables para el formulario del modal (con [(ngModel)]) ---
  public formNombres: string = '';
  public formApellidos: string = '';
  public formDocumento: string = '';
  public formTelefono: string = '';
  public formEmail: string = '';
  // -----------------------------------------------------------

  constructor(private clientesService: ClientesService, private messageService: MessageService) {}

  ngOnInit(): void {
    this.cargarClientes();
  }

  // --- 4. LÓGICA DE CARGA DE DATOS ---

  /** Carga la lista maestra de clientes desde el servicio. */
  public cargarClientes(): void {
    this.clientesService.getClientes().subscribe({
      next: (data) => {
        this.clientes = data;
      },
      error: (err) => {
        console.error('Error al cargar clientes:', err);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo cargar la lista de clientes.',
        });
      },
    });
  }

  // --- 5. MÉTODOS CRUD ---

  /** Abre el modal en modo 'Crear' y resetea los campos. */
  public abrirModalCrear(): void {
    this.modoModal = 'crear';
    this.clienteAEditar = null;
    // Resetea los campos del formulario
    this.formNombres = '';
    this.formApellidos = '';
    this.formDocumento = '';
    this.formTelefono = '';
    this.formEmail = '';
    this.displayModal = true;
  }

  /** Abre el modal en modo 'Editar' y carga los datos del cliente. */
  public abrirModalEditar(cliente: Cliente): void {
    this.modoModal = 'editar';
    this.clienteAEditar = cliente;

    // Carga los datos del cliente en el formulario
    this.formNombres = cliente.nombres;
    this.formApellidos = cliente.apellidos;
    this.formDocumento = cliente.documento;
    this.formTelefono = cliente.telefono;
    this.formEmail = cliente.email;

    this.displayModal = true;
  }

  /** Cierra el modal de Crear/Editar. */
  public cerrarModal(): void {
    this.displayModal = false;
  }

  /** Lógica para guardar (ya sea creando o editando). */
  public guardarCliente(): void {
    // Validación simple
    if (!this.formNombres || !this.formApellidos || !this.formDocumento || !this.formEmail) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Datos incompletos',
        detail: 'Nombres, Apellidos, Documento y Email son requeridos.',
      });
      return;
    }

    if (this.modoModal === 'crear') {
      // --- Lógica de Crear ---
      const nuevoCliente: Omit<Cliente, 'id' | 'activo'> = {
        nombres: this.formNombres,
        apellidos: this.formApellidos,
        documento: this.formDocumento,
        telefono: this.formTelefono,
        email: this.formEmail,
      };

      this.clientesService.crearCliente(nuevoCliente).subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Éxito',
            detail: 'Cliente creado.',
          });
          this.cargarClientes();
          this.cerrarModal();
        },
        error: (err) =>
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudo crear el cliente.',
          }),
      });
    } else {
      // --- Lógica de Editar ---
      if (this.clienteAEditar) {
        const cambios: Partial<Cliente> = {
          nombres: this.formNombres,
          apellidos: this.formApellidos,
          documento: this.formDocumento,
          telefono: this.formTelefono,
          email: this.formEmail,
        };

        this.clientesService.actualizarCliente(this.clienteAEditar.id, cambios).subscribe({
          next: () => {
            this.messageService.add({
              severity: 'success',
              summary: 'Éxito',
              detail: 'Cliente actualizado.',
            });
            this.cargarClientes();
            this.cerrarModal();
          },
          error: (err) =>
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'No se pudo actualizar el cliente.',
            }),
        });
      }
    }
  }

  /** Lógica para Activar/Inactivar un cliente. */
  public toggleEstado(cliente: Cliente): void {
    // (Añadimos una confirmación simple para seguridad)
    const accion = cliente.activo ? 'inactivar' : 'activar';
    if (!confirm(`¿Estás seguro de que deseas ${accion} a este cliente?`)) {
      return;
    }

    this.clientesService.toggleEstadoCliente(cliente.id, cliente.activo).subscribe({
      next: () => {
        const estado = !cliente.activo ? 'activado' : 'inactivado';
        this.messageService.add({
          severity: 'info',
          summary: 'Actualizado',
          detail: `Cliente ${estado}.`,
        });
        this.cargarClientes();
      },
      error: (err) =>
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo cambiar el estado.',
        }),
    });
  }
}
