import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ReportService } from '../../../core/services/report.service';
import { ReportSummary, ReportStatus } from '../../../core/models/report.model';

@Component({
  selector: 'app-my-reports',
  templateUrl: './my-reports.component.html',
  styleUrls: ['./my-reports.component.scss']
})
export class MyReportsComponent implements OnInit {
  reports: ReportSummary[] = [];
  filtered: ReportSummary[] = [];
  loading = true;
  activeFilter: ReportStatus | 'ALL' = 'ALL';
  searchTerm = '';

  totalElements = 0;
  page = 0;
  pageSize = 12;

  filters: { label: string; value: ReportStatus | 'ALL'; icon: string }[] = [
    { label: 'All',         value: 'ALL',         icon: 'list' },
    { label: 'Submitted',   value: 'SUBMITTED',   icon: 'hourglass_empty' },
    { label: 'Acknowledged',value: 'ACKNOWLEDGED',icon: 'visibility' },
    { label: 'In Progress', value: 'IN_PROGRESS', icon: 'build' },
    { label: 'Resolved',    value: 'RESOLVED',    icon: 'check_circle' },
    { label: 'Rejected',    value: 'REJECTED',    icon: 'cancel' }
  ];

  constructor(private reportService: ReportService, private router: Router) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.reportService.getMyReports(this.page, this.pageSize).subscribe({
      next: res => {
        if (res.success) {
          this.reports = res.data.content;
          this.totalElements = res.data.totalElements;
          this.applyFilter();
        }
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  setFilter(f: ReportStatus | 'ALL'): void {
    this.activeFilter = f;
    this.applyFilter();
  }

  applyFilter(): void {
    let r = [...this.reports];
    if (this.activeFilter !== 'ALL') r = r.filter(x => x.status === this.activeFilter);
    if (this.searchTerm.trim()) {
      const q = this.searchTerm.toLowerCase();
      r = r.filter(x => x.title.toLowerCase().includes(q) || x.referenceNo.toLowerCase().includes(q));
    }
    this.filtered = r;
  }

  open(id: number): void { this.router.navigate(['/citizen/reports', id]); }

  countByStatus(s: ReportStatus | 'ALL'): number {
    if (s === 'ALL') return this.reports.length;
    return this.reports.filter(r => r.status === s).length;
  }

  timeAgo(d: string): string {
    const diff = Date.now() - new Date(d).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
  }
}
