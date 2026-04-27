import { Component, OnInit, OnDestroy, Input } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { WebsocketService } from '../../../core/services/websocket.service';
import { User } from '../../../core/models/user.model';
import { Notification } from '../../../core/models/report.model';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss']
})
export class NavbarComponent implements OnInit, OnDestroy {
  @Input() sidenavToggle?: () => void;
  user: User | null = null;
  unreadCount = 0;
  recentNotifs: Notification[] = [];
  private subs = new Subscription();

  constructor(
    public auth: AuthService,
    private notifService: NotificationService,
    private ws: WebsocketService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.user = this.auth.currentUser;
    this.notifService.fetchUnreadCount();
    this.subs.add(this.notifService.unreadCount$.subscribe(c => this.unreadCount = c));
    // Real-time notifications
    if (this.user) {
      this.ws.connect(this.user.email);
      this.subs.add(this.ws.messages$.subscribe(msg => {
        this.recentNotifs.unshift(msg);
        if (this.recentNotifs.length > 5) this.recentNotifs.pop();
        this.notifService.setUnreadCount(this.unreadCount + 1);
      }));
    }
    this.loadRecentNotifs();
  }

  loadRecentNotifs(): void {
    this.notifService.getAll(0, 5).subscribe(r => {
      if (r.success) this.recentNotifs = r.data.content;
    });
  }

  markAllRead(): void {
    this.notifService.markAllRead().subscribe(() => this.loadRecentNotifs());
  }

  logout(): void { this.auth.logout(); }

  get initials(): string {
    return (this.user?.fullName ?? 'U').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }

  ngOnDestroy(): void { this.subs.unsubscribe(); this.ws.disconnect(); }
}
