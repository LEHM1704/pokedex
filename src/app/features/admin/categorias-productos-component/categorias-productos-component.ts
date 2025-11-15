import { Component, OnInit } from '@angular/core';
import { ProductosService } from '../../../../app/core/service/productos.service';
import { Categoria } from '../../../core/models/categoria.interface';
import { Producto } from '../../../core/models/producto.interface';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-categorias-productos-component',
  standalone: false,
  templateUrl: './categorias-productos-component.html',
  styleUrl: './categorias-productos-component.scss',
})
export class CategoriasProductosComponent implements OnInit {
  // --- 1. PROPIEDADES DE ESTADO Y VISTA ---
  public vistaActual: 'categorias' | 'productos' = 'categorias';
  public categoriaSeleccionada: Categoria | null = null;

  // --- 2. LISTAS DE DATOS ---
  public categorias: Categoria[] = [];
  public productos: Producto[] = [];

  // --- 3. BÚSQUEDA Y FILTRO ---
  public terminoBusquedaCat: string = ''; // Buscador de Categorías
  public terminoBusquedaProd: string = ''; // Buscador de Productos

  public get categoriesFiltradas(): Categoria[] {
    if (!this.terminoBusquedaCat) {
      return this.categorias;
    }
    return this.categorias.filter((cat) =>
      cat.nombre.toLowerCase().includes(this.terminoBusquedaCat.toLowerCase())
    );
  }

  public get productosFiltrados(): Producto[] {
    if (!this.terminoBusquedaProd) {
      return this.productos;
    }
    return this.productos.filter((prod) =>
      prod.nombre.toLowerCase().includes(this.terminoBusquedaProd.toLowerCase())
    );
  }

  // --- 4. ESTADO DE MODALES (CATEGORÍAS) ---
  public displayModalCat: boolean = false;
  public nombreCategoria: string = '';
  public categoriaAEditar: Categoria | null = null;
  public modoModalCat: 'crear' | 'editar' = 'crear';

  // --- 5. ESTADO DE MODALES (PRODUCTOS) ---
  public displayModalProd: boolean = false;
  public productoAEditar: Producto | null = null;
  public modoModalProd: 'crear' | 'editar' = 'crear';

  // Campos del formulario de Producto (usando ngModel)
  public formNombreProd: string = '';
  public formDescProd: string = '';
  public formPrecioProd: number = 0;
  public formStockProd: number = 0;

  constructor(private productosService: ProductosService, private messageService: MessageService) {}

  ngOnInit(): void {
    this.cargarCategorias();
  }

  // --- 7. LÓGICA DE CARGA DE DATOS Y NAVEGACIÓN ---

  public cargarCategorias(): void {
    this.productosService.getCategorias().subscribe((data) => {
      this.categorias = data;
    });
  }

  public cargarProductos(): void {
    if (this.categoriaSeleccionada) {
      this.productosService
        .getProductosPorCategoria(this.categoriaSeleccionada.id)
        .subscribe((data) => {
          this.productos = data;
        });
    }
  }

  public seleccionarCategoria(categoria: Categoria): void {
    this.categoriaSeleccionada = categoria;
    this.vistaActual = 'productos';
    this.cargarProductos();
  }

  public volverACategorias(): void {
    this.vistaActual = 'categorias';
    this.categoriaSeleccionada = null;
    this.productos = [];
    this.terminoBusquedaProd = '';
  }

  // --- 8. MÉTODOS CRUD: CATEGORÍAS ---

  public abrirModalCrearCat(): void {
    this.modoModalCat = 'crear';
    this.nombreCategoria = '';
    this.categoriaAEditar = null;
    this.displayModalCat = true;
  }

  public abrirModalEditarCat(categoria: Categoria): void {
    this.modoModalCat = 'editar';
    this.categoriaAEditar = categoria;
    this.nombreCategoria = categoria.nombre;
    this.displayModalCat = true;
  }

  public cerrarModalCat(): void {
    this.displayModalCat = false;
  }

  public guardarCategoria(): void {
    if (!this.nombreCategoria) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Nombre vacío',
        detail: 'El nombre es requerido.',
      });
      return;
    }

    if (this.modoModalCat === 'crear') {
      this.productosService.crearCategoria(this.nombreCategoria).subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Éxito',
            detail: 'Categoría creada.',
          });
          this.cargarCategorias();
          this.cerrarModalCat();
        },
        error: (err) =>
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudo crear.',
          }),
      });
    } else {
      if (this.categoriaAEditar) {
        this.productosService
          .actualizarCategoria(this.categoriaAEditar.id, this.nombreCategoria)
          .subscribe({
            next: () => {
              this.messageService.add({
                severity: 'success',
                summary: 'Éxito',
                detail: 'Categoría actualizada.',
              });
              this.cargarCategorias();
              this.cerrarModalCat();
            },
            error: (err) =>
              this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: 'No se pudo actualizar.',
              }),
          });
      }
    }
  }

  public toggleEstadoCategoria(categoria: Categoria): void {
    this.productosService.toggleEstadoCategoria(categoria.id, categoria.activo).subscribe({
      next: () => {
        const estado = !categoria.activo ? 'activada' : 'inactivada';
        this.messageService.add({
          severity: 'info',
          summary: 'Actualizado',
          detail: `Categoría ${estado}.`,
        });
        this.cargarCategorias();
      },
      error: (err) =>
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo cambiar el estado.',
        }),
    });
  }

  // --- 9. MÉTODOS CRUD: PRODUCTOS ---

  public abrirModalCrearProd(): void {
    this.modoModalProd = 'crear';
    this.productoAEditar = null;
    // Limpiar formulario
    this.formNombreProd = '';
    this.formDescProd = '';
    this.formPrecioProd = 0;
    this.formStockProd = 0;
    this.displayModalProd = true;
  }

  public abrirModalEditarProd(producto: Producto): void {
    this.modoModalProd = 'editar';
    this.productoAEditar = producto;
    // Cargar datos en formulario
    this.formNombreProd = producto.nombre;
    this.formDescProd = producto.descripcion;
    this.formPrecioProd = producto.precio;
    this.formStockProd = producto.stock;
    this.displayModalProd = true;
  }

  public cerrarModalProd(): void {
    this.displayModalProd = false;
  }

  public guardarProducto(): void {
    if (!this.formNombreProd || this.formPrecioProd <= 0) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Datos incompletos',
        detail: 'Nombre y Precio son requeridos.',
      });
      return;
    }

    if (this.modoModalProd === 'crear' && this.categoriaSeleccionada) {
      const nuevoProducto: Omit<Producto, 'id' | 'activo'> = {
        categoriaId: this.categoriaSeleccionada.id,
        nombre: this.formNombreProd,
        descripcion: this.formDescProd,
        precio: this.formPrecioProd,
        stock: this.formStockProd,
      };

      this.productosService.crearProducto(nuevoProducto).subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Éxito',
            detail: 'Producto creado.',
          });
          this.cargarProductos();
          this.cerrarModalProd();
        },
        error: (err) =>
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudo crear el producto.',
          }),
      });
    } else {
      // Modo Editar
      if (this.productoAEditar) {
        const productoActualizado: Partial<Producto> = {
          nombre: this.formNombreProd,
          descripcion: this.formDescProd,
          precio: this.formPrecioProd,
          stock: this.formStockProd,
          categoriaId: this.categoriaSeleccionada?.id, // (La API requiere category_id)
        };

        this.productosService
          .actualizarProducto(this.productoAEditar.id, productoActualizado)
          .subscribe({
            next: () => {
              this.messageService.add({
                severity: 'success',
                summary: 'Éxito',
                detail: 'Producto actualizado.',
              });
              this.cargarProductos();
              this.cerrarModalProd();
            },
            error: (err) =>
              this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: 'No se pudo actualizar el producto.',
              }),
          });
      }
    }
  }

  public toggleEstadoProducto(producto: Producto): void {
    this.productosService.toggleEstadoProducto(producto.id, producto.activo).subscribe({
      next: () => {
        const estado = !producto.activo ? 'activado' : 'inactivado';
        this.messageService.add({
          severity: 'info',
          summary: 'Actualizado',
          detail: `Producto ${estado}.`,
        });
        this.cargarProductos();
      },
      error: (err) =>
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo cambiar el estado.',
        }),
    });
  }

  // --- 10. MÉTODOS HELPERS (Utilidades) ---

  public getEstadoClass(activo: boolean): string {
    return activo ? 'text-green-600 bg-green-100' : 'text-red-600 bg-red-100';
  }
}
