import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ReportService } from '../../../core/services/report.service';
import { ReportSummary } from '../../../core/models/report.model';
import { User } from '../../../core/models/user.model';

@Component({
  selector: 'app-citizen-dashboard',
  templateUrl: './citizen-dashboard.component.html',
  styleUrls: ['./citizen-dashboard.component.scss']
})
export class CitizenDashboardComponent implements OnInit {
  user: User | null = null;
  reports: ReportSummary[] = [];
  loading = true;

  stats = { total: 0, open: 0, resolved: 0, rejected: 0 };

  constructor(
    public auth: AuthService,
    private reportService: ReportService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.user = this.auth.currentUser;
    this.loadReports();
  }

  loadReports(): void {
    this.reportService.getMyReports(0, 20).subscribe({
      next: res => {
        if (res.success) {
          this.reports = res.data.content;
          this.calcStats();
        }
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  calcStats(): void {
    this.stats.total = this.reports.length;
    this.stats.open = this.reports.filter(r =>
      ['SUBMITTED','ACKNOWLEDGED','IN_PROGRESS'].includes(r.status)).length;
    this.stats.resolved = this.reports.filter(r => r.status === 'RESOLVED').length;
    this.stats.rejected = this.reports.filter(r => r.status === 'REJECTED').length;
  }

  get recentReports(): ReportSummary[] { return this.reports.slice(0, 5); }

  openReport(id: number): void { this.router.navigate(['/citizen/reports', id]); }

  getStatusIcon(status: string): string {
    const map: Record<string, string> = {
      SUBMITTED: 'hourglass_empty', ACKNOWLEDGED: 'visibility',
      IN_PROGRESS: 'build', RESOLVED: 'check_circle',
      REJECTED: 'cancel', CLOSED: 'lock'
    };
    return map[status] ?? 'info';
  }

  timeAgo(dateStr: string): string {
    const diff = Date.now() - new Date(dateStr).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
  }
}
