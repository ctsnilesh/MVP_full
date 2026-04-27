import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CitizenLayoutComponent } from './layout/citizen-layout.component';
import { CitizenDashboardComponent } from './dashboard/citizen-dashboard.component';
import { SubmitReportComponent } from './submit-report/submit-report.component';
import { MyReportsComponent } from './my-reports/my-reports.component';
import { ReportDetailComponent } from './report-detail/report-detail.component';
import { LiveMapComponent } from './live-map/live-map.component';

const routes: Routes = [
  {
    path: '', component: CitizenLayoutComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: CitizenDashboardComponent },
      { path: 'submit', component: SubmitReportComponent },
      { path: 'my-reports', component: MyReportsComponent },
      { path: 'reports/:id', component: ReportDetailComponent },
      { path: 'map', component: LiveMapComponent }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CitizenRoutingModule {}
