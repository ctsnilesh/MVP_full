import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdminLayoutComponent } from './layout/admin-layout.component';
import { AdminDashboardComponent } from './dashboard/admin-dashboard.component';
import { AdminReportsComponent } from './reports/admin-reports.component';
import { AdminReportDetailComponent } from './report-detail/admin-report-detail.component';
import { DepartmentsComponent } from './departments/departments.component';
import { AnalyticsComponent } from './analytics/analytics.component';

const routes: Routes = [
  {
    path: '', component: AdminLayoutComponent,
    children: [
      { path: '',           redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard',  component: AdminDashboardComponent },
      { path: 'reports',    component: AdminReportsComponent },
      { path: 'reports/:id',component: AdminReportDetailComponent },
      { path: 'departments',component: DepartmentsComponent },
      { path: 'analytics',  component: AnalyticsComponent }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule {}
