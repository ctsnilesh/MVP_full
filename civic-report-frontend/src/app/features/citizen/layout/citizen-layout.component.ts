import { Component, ViewChild } from '@angular/core';
import { MatSidenav } from '@angular/material/sidenav';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-citizen-layout',
  templateUrl: './citizen-layout.component.html',
  styleUrls: ['./citizen-layout.component.scss']
})
export class CitizenLayoutComponent {
  @ViewChild('sidenav') sidenav!: MatSidenav;

  navItems = [
    { icon: 'dashboard',     label: 'Dashboard',      route: '/citizen/dashboard' },
    { icon: 'add_circle',    label: 'Submit Report',  route: '/citizen/submit' },
    { icon: 'list_alt',      label: 'My Reports',     route: '/citizen/my-reports' },
    { icon: 'map',           label: 'Live Map',       route: '/citizen/map' }
  ];

  constructor(public auth: AuthService) {}

  toggle(): void { this.sidenav.toggle(); }
}
