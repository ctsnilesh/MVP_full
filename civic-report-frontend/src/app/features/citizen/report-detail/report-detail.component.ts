import { Component, OnInit, AfterViewInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { FormControl, Validators } from '@angular/forms';
import { ReportService } from '../../../core/services/report.service';
import { AuthService } from '../../../core/services/auth.service';
import { Report } from '../../../core/models/report.model';
import * as L from 'leaflet';

@Component({
  selector: 'app-report-detail',
  templateUrl: './report-detail.component.html',
  styleUrls: ['./report-detail.component.scss']
})
export class ReportDetailComponent implements OnInit, AfterViewInit {
  report: Report | null = null;
  loading = true;
  commentCtrl = new FormControl('', [Validators.required, Validators.minLength(3)]);
  submittingComment = false;
  upvoting = false;
  private map!: L.Map;

  constructor(
    private route: ActivatedRoute,
    private reportService: ReportService,
    public auth: AuthService,
    private snack: MatSnackBar
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.reportService.getById(id).subscribe({
      next: res => { if (res.success) this.report = res.data; this.loading = false; },
      error: () => this.loading = false
    });
  }

  ngAfterViewInit(): void { setTimeout(() => this.initMap(), 600); }

  private initMap(): void {
    if (!this.report || this.map) return;
    const lat = Number(this.report.latitude);
    const lng = Number(this.report.longitude);
    this.map = L.map('detail-map', { center: [lat, lng], zoom: 15, zoomControl: true });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(this.map);
    const icon = L.icon({
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      iconSize: [25, 41], iconAnchor: [12, 41]
    });
    L.marker([lat, lng], { icon })
      .addTo(this.map)
      .bindPopup(this.report.title)
      .openPopup();
  }

  upvote(): void {
    if (!this.report || this.upvoting) return;
    this.upvoting = true;
    this.reportService.upvote(this.report.id).subscribe({
      next: res => { if (this.report) this.report.upvoteCount = res.data.upvoteCount; },
      complete: () => this.upvoting = false
    });
  }

  submitComment(): void {
    if (this.commentCtrl.invalid || !this.report) return;
    this.submittingComment = true;
    this.reportService.addComment(this.report.id, this.commentCtrl.value!).subscribe({
      next: res => {
        if (res.success && this.report) {
          this.report.comments = [...(this.report.comments ?? []), res.data];
          this.commentCtrl.reset();
          this.snack.open('Comment added', '', { duration: 2000 });
        }
      },
      complete: () => this.submittingComment = false
    });
  }

  get statusSteps() {
    return ['SUBMITTED','ACKNOWLEDGED','IN_PROGRESS','RESOLVED'];
  }

  stepIndex(status: string): number {
    return this.statusSteps.indexOf(status);
  }

  isStepDone(step: string): boolean {
    if (!this.report) return false;
    if (this.report.status === 'REJECTED') return false;
    return this.stepIndex(this.report.status) >= this.stepIndex(step);
  }
}
