import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SalonesMesas } from './salones-mesas/salones-mesas';
import { CategoriasProductosComponent } from './categorias-productos-component/categorias-productos-component';
import { ClientesComponent } from './clientes-component/clientes-component';
import { AdminSidebar } from '../../shared/components/admin-sidebar/admin-sidebar';
import { authGuard } from '../../core/guards/auth_guards';

const routes: Routes = [
  {
    path: '',
    component: AdminSidebar,
    canActivate: [authGuard],
    children: [
      {
        path: 'listado-salones-mesas',
        component: SalonesMesas,
        canActivate: [authGuard],
      },
      {
        path: 'listado-categorias-productos',
        component: CategoriasProductosComponent,
        canActivate: [authGuard],
      },
      {
        path: 'listado-clientes',
        component: ClientesComponent,
        canActivate: [authGuard],
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AdminRoutingModule {}
