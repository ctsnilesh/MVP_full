import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { NavbarComponent } from './components/navbar/navbar.component';
import { StatusBadgeComponent } from './components/status-badge/status-badge.component';
import { PriorityBadgeComponent } from './components/priority-badge/priority-badge.component';
import { ReplacePipe } from './pipes/replace.pipe';

@NgModule({
  declarations: [NavbarComponent, StatusBadgeComponent, PriorityBadgeComponent, ReplacePipe],
  imports: [
    CommonModule, RouterModule,
    MatToolbarModule, MatButtonModule, MatIconModule, MatMenuModule,
    MatBadgeModule, MatChipsModule, MatTooltipModule, MatDividerModule,
    MatProgressSpinnerModule
  ],
  exports: [
    CommonModule, RouterModule,
    NavbarComponent, StatusBadgeComponent, PriorityBadgeComponent, ReplacePipe,
    MatToolbarModule, MatButtonModule, MatIconModule, MatMenuModule,
    MatBadgeModule, MatTooltipModule, MatDividerModule, MatProgressSpinnerModule
  ]
})
export class SharedModule {}
