import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminRoutingModule } from './admin-routing-module';
import { SalonesMesas } from './salones-mesas/salones-mesas';
import { CategoriasProductosComponent } from './categorias-productos-component/categorias-productos-component';
import { ClientesComponent } from './clientes-component/clientes-component';
import { PageNotFoundComponent } from './page-not-found-component/page-not-found-component';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';
import { RippleModule } from 'primeng/ripple';
import { InputNumberModule } from 'primeng/inputnumber';
import { TableModule } from 'primeng/table';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { InputMaskModule } from 'primeng/inputmask';

@NgModule({
  declarations: [
    SalonesMesas,
    CategoriasProductosComponent,
    ClientesComponent,
    PageNotFoundComponent,
  ],
  imports: [
    CommonModule,
    AdminRoutingModule,
    DialogModule,
    ButtonModule,
    InputTextModule,
    ToastModule,
    RippleModule,
    FormsModule,
    InputNumberModule,
    ReactiveFormsModule,
    InputMaskModule,
    TableModule,
  ],
  exports: [PageNotFoundComponent],
})
export class AdminModule {}
