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
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatStepperModule } from '@angular/material/stepper';
import { MatDialogModule } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatBadgeModule } from '@angular/material/badge';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatTabsModule } from '@angular/material/tabs';

import { SharedModule } from '../../shared/shared.module';
import { CitizenRoutingModule } from './citizen-routing.module';
import { CitizenLayoutComponent } from './layout/citizen-layout.component';
import { CitizenDashboardComponent } from './dashboard/citizen-dashboard.component';
import { SubmitReportComponent } from './submit-report/submit-report.component';
import { MyReportsComponent } from './my-reports/my-reports.component';
import { ReportDetailComponent } from './report-detail/report-detail.component';
import { LiveMapComponent } from './live-map/live-map.component';

@NgModule({
  declarations: [
    CitizenLayoutComponent, CitizenDashboardComponent,
    SubmitReportComponent, MyReportsComponent,
    ReportDetailComponent, LiveMapComponent
  ],
  imports: [
    SharedModule, CitizenRoutingModule,
    ReactiveFormsModule, FormsModule,
    MatSidenavModule, MatListModule, MatCardModule,
    MatFormFieldModule, MatInputModule, MatSelectModule,
    MatButtonModule, MatIconModule, MatTableModule,
    MatPaginatorModule, MatChipsModule, MatSnackBarModule,
    MatProgressSpinnerModule, MatStepperModule, MatDialogModule,
    MatDividerModule, MatBadgeModule, MatMenuModule,
    MatTooltipModule, MatTabsModule
  ]
})
export class CitizenModule {}
