import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CoreRoutingModule } from './core.routing';
import { Login } from './login/login';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { FormsModule } from '@angular/forms';
import { DividerModule } from 'primeng/divider';
import { NgModel } from '@angular/forms';
import { ToastModule } from 'primeng/toast';

@NgModule({
  declarations: [Login],
  imports: [
    CommonModule,
    CoreRoutingModule,
    ButtonModule,
    InputTextModule,
    FormsModule,
    DividerModule,
    ToastModule,
  ],
})
export class CoreModule {}
