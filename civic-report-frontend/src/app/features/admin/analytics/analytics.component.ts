import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { AnalyticsService } from '../../../core/services/analytics.service';
import { AnalyticsData } from '../../../core/models/report.model';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-analytics',
  templateUrl: './analytics.component.html',
  styleUrls: ['./analytics.component.scss']
})
export class AnalyticsComponent implements OnInit, AfterViewInit {
  @ViewChild('statusChart')  statusRef!:  ElementRef<HTMLCanvasElement>;
  @ViewChild('priorityChart')priorityRef!:ElementRef<HTMLCanvasElement>;
  @ViewChild('deptChart')    deptRef!:    ElementRef<HTMLCanvasElement>;
  @ViewChild('trendChart')   trendRef!:   ElementRef<HTMLCanvasElement>;
  @ViewChild('catChart')     catRef!:     ElementRef<HTMLCanvasElement>;

  analytics: AnalyticsData | null = null;
  loading = true;
  private charts: Chart[] = [];

  constructor(private analyticsService: AnalyticsService) {}

  ngOnInit(): void {
    this.analyticsService.getDashboard().subscribe({
      next: res => {
        if (res.success) { this.analytics = res.data; }
        this.loading = false;
        if (!this.loading) this.buildCharts();
      },
      error: () => this.loading = false
    });
  }

  ngAfterViewInit(): void { if (this.analytics) this.buildCharts(); }

  private buildCharts(): void {
    if (!this.analytics) return;
    setTimeout(() => {
      this.charts.forEach(c => c.destroy());
      this.charts = [];
      const d = this.analytics!;

      // Status doughnut
      if (this.statusRef) {
        this.charts.push(new Chart(this.statusRef.nativeElement, {
          type: 'doughnut',
          data: {
            labels: Object.keys(d.reportsByStatus),
            datasets: [{ data: Object.values(d.reportsByStatus),
              backgroundColor: ['#1565c0','#283593','#e65100','#2e7d32','#c62828','#6a1b9a'],
              borderWidth: 0, hoverOffset: 8 }]
          },
          options: { responsive: true, cutout: '65%',
            plugins: { legend: { position: 'right', labels: { padding: 14, font: { size: 12 } } } } }
        }));
      }

      // Priority doughnut
      if (this.priorityRef) {
        this.charts.push(new Chart(this.priorityRef.nativeElement, {
          type: 'doughnut',
          data: {
            labels: Object.keys(d.reportsByPriority),
            datasets: [{ data: Object.values(d.reportsByPriority),
              backgroundColor: ['#43a047','#f9a825','#e53935','#880e4f'],
              borderWidth: 0, hoverOffset: 8 }]
          },
          options: { responsive: true, cutout: '65%',
            plugins: { legend: { position: 'right', labels: { padding: 14, font: { size: 12 } } } } }
        }));
      }

      // Department horizontal bar
      if (this.deptRef) {
        const depts = d.reportsByDepartment;
        this.charts.push(new Chart(this.deptRef.nativeElement, {
          type: 'bar',
          data: {
            labels: Object.keys(depts),
            datasets: [{ label: 'Reports', data: Object.values(depts),
              backgroundColor: '#3949ab', borderRadius: 6, barThickness: 20 }]
          },
          options: { indexAxis: 'y', responsive: true,
            plugins: { legend: { display: false } },
            scales: { x: { beginAtZero: true, grid: { color: '#f0f2f8' } },
                      y: { grid: { display: false } } } }
        }));
      }

      // 30-day trend area
      if (this.trendRef && d.dailyTrend?.length) {
        const trend = d.dailyTrend;
        this.charts.push(new Chart(this.trendRef.nativeElement, {
          type: 'line',
          data: {
            labels: trend.map(t => t.date.slice(5)),
            datasets: [{ label: 'Reports Submitted', data: trend.map(t => t.count),
              borderColor: '#3949ab', backgroundColor: 'rgba(57,73,171,.1)',
              borderWidth: 2.5, fill: true, tension: 0.4,
              pointRadius: 3, pointBackgroundColor: '#3949ab',
              pointHoverRadius: 5 }]
          },
          options: { responsive: true,
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true, grid: { color: '#f0f2f8' } },
                      x: { grid: { display: false },
                           ticks: { maxTicksLimit: 10 } } } }
        }));
      }

      // Category bar
      if (this.catRef) {
        const cats = d.reportsByCategory;
        this.charts.push(new Chart(this.catRef.nativeElement, {
          type: 'bar',
          data: {
            labels: Object.keys(cats),
            datasets: [{ label: 'Reports', data: Object.values(cats),
              backgroundColor: ['#ef5350','#f97316','#eab308','#3b82f6','#8b5cf6','#22c55e','#ec4899','#f59e0b'],
              borderRadius: 6, barThickness: 28 }]
          },
          options: { responsive: true,
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true, grid: { color: '#f0f2f8' } },
                      x: { grid: { display: false } } } }
        }));
      }
    }, 150);
  }

  get resolutionRate(): number {
    if (!this.analytics || !this.analytics.totalReports) return 0;
    return Math.round((this.analytics.resolvedReports / this.analytics.totalReports) * 100);
  }

  get rejectionRate(): number {
    if (!this.analytics || !this.analytics.totalReports) return 0;
    return Math.round((this.analytics.rejectedReports / this.analytics.totalReports) * 100);
  }
}
