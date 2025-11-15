import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SharedRoutingModule } from './shared-routing-module';
import { AdminNavbar } from './components/admin-navbar/admin-navbar';
import { AdminSidebar } from './components/admin-sidebar/admin-sidebar';

@NgModule({
  declarations: [AdminNavbar, AdminSidebar],
  imports: [CommonModule, SharedRoutingModule],
  exports: [AdminNavbar, AdminSidebar],
})
export class SharedModule {}
