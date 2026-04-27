import { Component, OnInit, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AnalyticsService } from '../../../core/services/analytics.service';
import { ReportService } from '../../../core/services/report.service';
import { AuthService } from '../../../core/services/auth.service';
import { AnalyticsData, ReportSummary } from '../../../core/models/report.model';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.scss']
})
export class AdminDashboardComponent implements OnInit, AfterViewInit {
  @ViewChild('statusChart') statusChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('trendChart')  trendChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('catChart')    catChartRef!: ElementRef<HTMLCanvasElement>;

  analytics: AnalyticsData | null = null;
  recentReports: ReportSummary[] = [];
  loading = true;
  private charts: Chart[] = [];

  constructor(
    private analyticsService: AnalyticsService,
    private reportService: ReportService,
    private router: Router,
    public auth: AuthService
  ) {}

  get isStaffOnly(): boolean { return this.auth.currentUser?.role === 'STAFF'; }

  get dashboardTitle(): string {
    return this.isStaffOnly ? 'Department Dashboard' : 'Admin Dashboard';
  }

  get dashboardSubtitle(): string {
    return this.isStaffOnly
      ? 'Reports assigned to your department'
      : 'Real-time overview of city issue reports';
  }

  ngOnInit(): void {
    const deptId = this.isStaffOnly ? this.auth.currentUser?.departmentId : undefined;

    this.analyticsService.getDashboard(deptId).subscribe({
      next: res => { if (res.success) { this.analytics = res.data; this.buildCharts(); } this.loading = false; },
      error: () => this.loading = false
    });
    this.reportService.getAllReports({ page: 0, size: 8, departmentId: deptId }).subscribe(r => {
      if (r.success) this.recentReports = r.data.content;
    });
  }

  ngAfterViewInit(): void { if (this.analytics) this.buildCharts(); }

  private buildCharts(): void {
    if (!this.analytics) return;
    setTimeout(() => {
      this.charts.forEach(c => c.destroy());
      this.charts = [];

      // Status doughnut
      if (this.statusChartRef) {
        const statusData = this.analytics!.reportsByStatus;
        this.charts.push(new Chart(this.statusChartRef.nativeElement, {
          type: 'doughnut',
          data: {
            labels: Object.keys(statusData),
            datasets: [{ data: Object.values(statusData),
              backgroundColor: ['#1565c0','#283593','#e65100','#2e7d32','#c62828','#6a1b9a'],
              borderWidth: 0, hoverOffset: 6 }]
          },
          options: { responsive: true, plugins: { legend: { position: 'bottom',
            labels: { padding: 16, font: { size: 11 } } } }, cutout: '68%' }
        }));
      }

      // Trend line
      if (this.trendChartRef && this.analytics!.dailyTrend?.length) {
        const trend = this.analytics!.dailyTrend;
        this.charts.push(new Chart(this.trendChartRef.nativeElement, {
          type: 'line',
          data: {
            labels: trend.map(t => t.date.slice(5)),
            datasets: [{ label: 'Reports', data: trend.map(t => t.count),
              borderColor: '#3949ab', backgroundColor: 'rgba(57,73,171,.08)',
              borderWidth: 2.5, fill: true, tension: 0.4, pointRadius: 3,
              pointBackgroundColor: '#3949ab' }]
          },
          options: { responsive: true, plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true, grid: { color: '#f0f2f8' } },
                      x: { grid: { display: false } } } }
        }));
      }

      // Category bar
      if (this.catChartRef) {
        const cats = this.analytics!.reportsByCategory;
        this.charts.push(new Chart(this.catChartRef.nativeElement, {
          type: 'bar',
          data: {
            labels: Object.keys(cats),
            datasets: [{ label: 'Reports', data: Object.values(cats),
              backgroundColor: '#3949ab', borderRadius: 6, barThickness: 22 }]
          },
          options: { responsive: true, plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true, grid: { color: '#f0f2f8' } },
                      x: { grid: { display: false } } } }
        }));
      }
    }, 100);
  }

  open(id: number): void { this.router.navigate(['/admin/reports', id]); }

  timeAgo(d: string): string {
    const diff = Date.now() - new Date(d).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
  }
}
