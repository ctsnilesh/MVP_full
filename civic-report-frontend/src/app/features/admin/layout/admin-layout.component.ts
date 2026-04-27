import { Component, ViewChild } from '@angular/core';
import { MatSidenav } from '@angular/material/sidenav';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-admin-layout',
  templateUrl: './admin-layout.component.html',
  styleUrls: ['./admin-layout.component.scss']
})
export class AdminLayoutComponent {
  @ViewChild('sidenav') sidenav!: MatSidenav;

  private adminNav = [
    { icon: 'dashboard',   label: 'Dashboard',   route: '/admin/dashboard'   },
    { icon: 'assignment',  label: 'All Reports', route: '/admin/reports'     },
    { icon: 'business',    label: 'Departments', route: '/admin/departments' },
    { icon: 'bar_chart',   label: 'Analytics',   route: '/admin/analytics'   }
  ];

  private staffNav = [
    { icon: 'dashboard',   label: 'Dashboard',      route: '/admin/dashboard' },
    { icon: 'assignment',  label: 'Dept Reports',   route: '/admin/reports'   }
  ];

  constructor(public auth: AuthService) {}

  get isStaffOnly(): boolean {
    return this.auth.currentUser?.role === 'STAFF';
  }

  get navItems() {
    return this.isStaffOnly ? this.staffNav : this.adminNav;
  }

  get portalLabel(): string {
    return this.isStaffOnly ? 'STAFF PORTAL' : 'ADMIN PORTAL';
  }

  toggle(): void { this.sidenav.toggle(); }
}
