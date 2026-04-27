import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { ReportService } from '../../../core/services/report.service';
import { AuthService } from '../../../core/services/auth.service';
import { ReportSummary } from '../../../core/models/report.model';

@Component({
  selector: 'app-admin-reports',
  templateUrl: './admin-reports.component.html',
  styleUrls: ['./admin-reports.component.scss']
})
export class AdminReportsComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  dataSource = new MatTableDataSource<ReportSummary>();
  displayedColumns = ['referenceNo','title','category','status','priority','department','date','actions'];

  totalElements = 0;
  page = 0;
  pageSize = 15;
  loading = true;

  filters = { status: '', priority: '', search: '' };
  staffDepartmentId: number | undefined = undefined;

  statuses = ['','SUBMITTED','ACKNOWLEDGED','IN_PROGRESS','RESOLVED','REJECTED','CLOSED'];
  priorities = ['','LOW','MEDIUM','HIGH','CRITICAL'];

  get isStaffOnly(): boolean { return this.auth.currentUser?.role === 'STAFF'; }

  constructor(private reportService: ReportService, private router: Router, public auth: AuthService) {}

  ngOnInit(): void {
    // Lock staff to their own department's reports
    if (this.isStaffOnly && this.auth.currentUser?.departmentId) {
      this.staffDepartmentId = this.auth.currentUser.departmentId;
    }
    this.load();
  }

  load(): void {
    this.loading = true;
    this.reportService.getAllReports({
      status:       this.filters.status   || undefined,
      priority:     this.filters.priority || undefined,
      search:       this.filters.search   || undefined,
      departmentId: this.staffDepartmentId,
      page: this.page, size: this.pageSize
    }).subscribe({
      next: res => {
        if (res.success) {
          this.dataSource.data = res.data.content;
          this.totalElements = res.data.totalElements;
        }
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        // 401 handled globally by interceptor (redirects to login)
        // other errors: show console details
        if (err.status !== 401) {
          console.error('Failed to load reports', err);
        }
      }
    });
  }

  onPage(e: PageEvent): void {
    this.page = e.pageIndex;
    this.pageSize = e.pageSize;
    this.load();
  }

  applyFilters(): void { this.page = 0; this.load(); }
  clearFilters(): void { this.filters = { status:'', priority:'', search:'' }; this.applyFilters(); }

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
