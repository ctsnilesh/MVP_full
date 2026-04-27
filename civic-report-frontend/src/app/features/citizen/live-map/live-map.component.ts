import { Component, OnInit, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { ReportService } from '../../../core/services/report.service';
import { ReportSummary } from '../../../core/models/report.model';
import * as L from 'leaflet';

@Component({
  selector: 'app-live-map',
  templateUrl: './live-map.component.html',
  styleUrls: ['./live-map.component.scss']
})
export class LiveMapComponent implements OnInit, AfterViewInit {
  reports: ReportSummary[] = [];
  selectedReport: ReportSummary | null = null;
  loading = true;
  statusFilter = 'ALL';
  private map!: L.Map;
  private markers: L.Marker[] = [];

  statusOptions = ['ALL','SUBMITTED','ACKNOWLEDGED','IN_PROGRESS','RESOLVED','REJECTED'];

  constructor(private reportService: ReportService, private router: Router) {}

  ngOnInit(): void {
    this.reportService.getAllForMap().subscribe({
      next: res => { if (res.success) this.reports = res.data; this.loading = false; this.renderMarkers(); },
      error: () => this.loading = false
    });
  }

  ngAfterViewInit(): void { this.initMap(); }

  private initMap(): void {
    this.map = L.map('live-map', { center: [20.5937, 78.9629], zoom: 5 });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(this.map);
  }

  private renderMarkers(): void {
    if (!this.map) return;
    this.markers.forEach(m => this.map.removeLayer(m));
    this.markers = [];
    const filtered = this.statusFilter === 'ALL'
      ? this.reports
      : this.reports.filter(r => r.status === this.statusFilter);

    filtered.forEach(r => {
      const color = this.statusColor(r.status);
      const icon = L.divIcon({
        className: '',
        html: `<div style="background:${color};width:14px;height:14px;border-radius:50%;
               border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35)"></div>`,
        iconSize: [14, 14], iconAnchor: [7, 7]
      });
      const marker = L.marker([Number(r.latitude), Number(r.longitude)], { icon })
        .addTo(this.map)
        .bindPopup(`
          <div style="font-family:Inter,sans-serif;min-width:200px">
            <div style="font-size:.7rem;font-weight:700;color:#283593;margin-bottom:4px">${r.referenceNo}</div>
            <div style="font-weight:700;font-size:.9rem;margin-bottom:6px">${r.title}</div>
            <div style="display:flex;gap:6px;align-items:center;margin-bottom:8px">
              <span style="background:${color}22;color:${color};padding:2px 8px;border-radius:12px;font-size:.72rem;font-weight:700">${r.status.replace('_',' ')}</span>
              <span style="background:#e8eaf6;color:#283593;padding:2px 8px;border-radius:12px;font-size:.72rem;font-weight:700">${r.categoryName}</span>
            </div>
            <button onclick="window.dispatchEvent(new CustomEvent('openReport',{detail:${r.id}}))"
              style="background:#283593;color:#fff;border:none;padding:6px 14px;border-radius:8px;cursor:pointer;font-size:.8rem;width:100%">
              View Details →
            </button>
          </div>
        `);
      marker.on('click', () => this.selectedReport = r);
      this.markers.push(marker);
    });

    if (this.markers.length) {
      const group = L.featureGroup(this.markers);
      this.map.fitBounds(group.getBounds().pad(0.1));
    }
  }

  applyFilter(): void { this.renderMarkers(); }

  openReport(): void {
    if (this.selectedReport) this.router.navigate(['/citizen/reports', this.selectedReport.id]);
  }

  private statusColor(s: string): string {
    const map: Record<string, string> = {
      SUBMITTED: '#1565c0', ACKNOWLEDGED: '#283593',
      IN_PROGRESS: '#e65100', RESOLVED: '#2e7d32',
      REJECTED: '#c62828', CLOSED: '#6a1b9a'
    };
    return map[s] ?? '#666';
  }

  get filteredCount(): number {
    return this.statusFilter === 'ALL' ? this.reports.length
      : this.reports.filter(r => r.status === this.statusFilter).length;
  }
}
