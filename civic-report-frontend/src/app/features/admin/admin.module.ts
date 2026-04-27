import { NgModule } from '@angular/core';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialogModule } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatTabsModule } from '@angular/material/tabs';
import { MatBadgeModule } from '@angular/material/badge';
import { MatExpansionModule } from '@angular/material/expansion';

import { SharedModule } from '../../shared/shared.module';
import { AdminRoutingModule } from './admin-routing.module';
import { AdminLayoutComponent } from './layout/admin-layout.component';
import { AdminDashboardComponent } from './dashboard/admin-dashboard.component';
import { AdminReportsComponent } from './reports/admin-reports.component';
import { AdminReportDetailComponent } from './report-detail/admin-report-detail.component';
import { DepartmentsComponent } from './departments/departments.component';
import { AnalyticsComponent } from './analytics/analytics.component';

@NgModule({
  declarations: [
    AdminLayoutComponent, AdminDashboardComponent,
    AdminReportsComponent, AdminReportDetailComponent,
    DepartmentsComponent, AnalyticsComponent
  ],
  imports: [
    SharedModule, AdminRoutingModule,
    ReactiveFormsModule, FormsModule,
    MatSidenavModule, MatListModule, MatCardModule,
    MatFormFieldModule, MatInputModule, MatSelectModule,
    MatButtonModule, MatIconModule, MatTableModule,
    MatPaginatorModule, MatSortModule, MatChipsModule,
    MatSnackBarModule, MatProgressSpinnerModule, MatDialogModule,
    MatDividerModule, MatMenuModule, MatTooltipModule,
    MatTabsModule, MatBadgeModule, MatExpansionModule
  ]
})
export class AdminModule {}
