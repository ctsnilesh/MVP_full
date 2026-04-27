import { Component, OnInit, AfterViewInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormControl, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ReportService } from '../../../core/services/report.service';
import { AdminService } from '../../../core/services/admin.service';
import { DepartmentService } from '../../../core/services/department.service';
import { AuthService } from '../../../core/services/auth.service';
import { Report, Department } from '../../../core/models/report.model';
import { User } from '../../../core/models/user.model';
import * as L from 'leaflet';

@Component({
  selector: 'app-admin-report-detail',
  templateUrl: './admin-report-detail.component.html',
  styleUrls: ['./admin-report-detail.component.scss']
})
export class AdminReportDetailComponent implements OnInit, AfterViewInit {
  report: Report | null = null;
  departments: Department[] = [];
  staffList: User[] = [];
  loading = true;
  private map!: L.Map;

  statusCtrl     = new FormControl('');
  statusNote     = new FormControl('');
  deptCtrl       = new FormControl<number | null>(null);
  staffCtrl      = new FormControl<number | null>(null);
  commentCtrl    = new FormControl('', [Validators.required, Validators.minLength(3)]);
  internalCtrl   = new FormControl(false);

  updatingStatus = false;
  assigning      = false;
  addingComment  = false;

  allStatuses = ['SUBMITTED','ACKNOWLEDGED','IN_PROGRESS','RESOLVED','REJECTED','CLOSED'];

  get isStaffOnly(): boolean { return this.auth.currentUser?.role === 'STAFF'; }

  /** Staff can only move a report to IN_PROGRESS, RESOLVED or CLOSED */
  get availableStatuses(): string[] {
    return this.isStaffOnly
      ? ['IN_PROGRESS', 'RESOLVED', 'CLOSED']
      : this.allStatuses;
  }

  constructor(
    private route: ActivatedRoute,
    private reportService: ReportService,
    private adminService: AdminService,
    private deptService: DepartmentService,
    public auth: AuthService,
    private snack: MatSnackBar
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.reportService.getById(id).subscribe({
      next: res => {
        if (res.success) {
          this.report = res.data;
          this.statusCtrl.setValue(res.data.status);
          this.deptCtrl.setValue(res.data.assignedDepartmentId ?? null);
        }
        this.loading = false;
      },
      error: () => this.loading = false
    });
    this.deptService.getAll().subscribe(r => { if (r.success) this.departments = r.data; });
  }

  ngAfterViewInit(): void { setTimeout(() => this.initMap(), 500); }

  private initMap(): void {
    if (!this.report || this.map) return;
    const lat = Number(this.report.latitude), lng = Number(this.report.longitude);
    this.map = L.map('admin-detail-map', { center: [lat, lng], zoom: 15 });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(this.map);
    const icon = L.icon({
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      iconSize: [25, 41], iconAnchor: [12, 41]
    });
    L.marker([lat, lng], { icon }).addTo(this.map)
      .bindPopup(this.report.title).openPopup();
  }

  onDeptChange(deptId: number | null): void {
    this.staffCtrl.setValue(null);
    this.staffList = [];
    if (deptId) {
      this.adminService.getStaffByDept(deptId).subscribe(r => {
        if (r.success) this.staffList = r.data;
      });
    }
  }

  updateStatus(): void {
    if (!this.report || !this.statusCtrl.value) return;
    this.updatingStatus = true;
    this.adminService.updateStatus(this.report.id, this.statusCtrl.value, this.statusNote.value ?? '').subscribe({
      next: res => {
        if (res.success) { this.report = res.data; this.snack.open('Status updated!', '', { duration: 2500 }); }
      },
      error: () => this.snack.open('Update failed', 'Close', { duration: 3000, panelClass: 'snack-error' }),
      complete: () => this.updatingStatus = false
    });
  }

  assign(): void {
    if (!this.report || !this.deptCtrl.value) return;
    this.assigning = true;
    this.adminService.assignReport(this.report.id, {
      departmentId: this.deptCtrl.value,
      staffId: this.staffCtrl.value ?? undefined
    }).subscribe({
      next: res => {
        if (res.success) { this.report = res.data; this.snack.open('Report assigned!', '', { duration: 2500 }); }
      },
      error: () => this.snack.open('Assignment failed', 'Close', { duration: 3000, panelClass: 'snack-error' }),
      complete: () => this.assigning = false
    });
  }

  submitComment(): void {
    if (!this.report || this.commentCtrl.invalid) return;
    this.addingComment = true;
    const isInternal = this.internalCtrl.value ?? false;
    const call = isInternal
      ? this.adminService.addInternalComment(this.report.id, this.commentCtrl.value!)
      : this.reportService.addComment(this.report.id, this.commentCtrl.value!, false);

    call.subscribe({
      next: res => {
        if (res.success && this.report) {
          this.report.comments = [...(this.report.comments ?? []), res.data];
          this.commentCtrl.reset(); this.internalCtrl.setValue(false);
          this.snack.open('Comment added', '', { duration: 2000 });
        }
      },
      complete: () => this.addingComment = false
    });
  }

  get allComments() {
    return this.report?.comments ?? [];
  }
}
