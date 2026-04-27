import { Component, OnInit, AfterViewInit, ElementRef, ViewChild, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ReportService } from '../../../core/services/report.service';
import { CategoryService } from '../../../core/services/category.service';
import { Category } from '../../../core/models/report.model';
import * as L from 'leaflet';

@Component({
  selector: 'app-submit-report',
  templateUrl: './submit-report.component.html',
  styleUrls: ['./submit-report.component.scss']
})
export class SubmitReportComponent implements OnInit, AfterViewInit {
  @ViewChild('mapRef') mapRef!: ElementRef;
  @ViewChild('cameraVideo', { static: false }) cameraVideo!: ElementRef<HTMLVideoElement>;

  // Camera modal state
  showCameraModal = false;
  private cameraStream: MediaStream | null = null;

  step1 = this.fb.group({
    title:       ['', [Validators.required, Validators.minLength(5)]],
    categoryId:  [null as number | null, Validators.required],
    description: [''],
    priority:    ['MEDIUM']
  });

  categories: Category[] = [];
  priorities = ['LOW','MEDIUM','HIGH','CRITICAL'];
  selectedFiles: File[] = [];
  previews: string[] = [];
  loading = false;

  private map!: L.Map;
  private marker!: L.Marker;
  lat = 0; lng = 0; address = '';

  constructor(
    private fb: FormBuilder,
    private reportService: ReportService,
    private categoryService: CategoryService,
    private router: Router,
    private snack: MatSnackBar,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.categoryService.getActive().subscribe(r => {
      if (r.success) this.categories = r.data;
    });
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.initMap(), 300);
  }

  private initMap(): void {
    this.map = L.map('submit-map', { center: [20.5937, 78.9629], zoom: 5 });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(this.map);

    const icon = L.icon({
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      iconSize: [25, 41], iconAnchor: [12, 41]
    });

    // Try geolocation
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(pos => {
        this.lat = pos.coords.latitude;
        this.lng = pos.coords.longitude;
        this.map.setView([this.lat, this.lng], 15);
        this.placeMarker(this.lat, this.lng, icon);
      });
    }

    this.map.on('click', (e: L.LeafletMouseEvent) => {
      this.lat = e.latlng.lat;
      this.lng = e.latlng.lng;
      this.placeMarker(this.lat, this.lng, icon);
      this.reverseGeocode(this.lat, this.lng);
    });
  }

  private placeMarker(lat: number, lng: number, icon: L.Icon): void {
    if (this.marker) this.map.removeLayer(this.marker);
    this.marker = L.marker([lat, lng], { icon, draggable: true }).addTo(this.map);
    this.marker.on('dragend', (e: any) => {
      const pos = e.target.getLatLng();
      this.lat = pos.lat; this.lng = pos.lng;
      this.reverseGeocode(this.lat, this.lng);
    });
  }

  private reverseGeocode(lat: number, lng: number): void {
    fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`)
      .then(r => r.json())
      .then(d => this.address = d.display_name ?? '')
      .catch(() => {});
  }

  /** Opens the live camera modal using getUserMedia (works on desktop + mobile) */
  openCamera(): void {
    if (this.selectedFiles.length >= 5) return;
    if (!navigator.mediaDevices?.getUserMedia) {
      // Fallback: trigger native file picker with capture attribute
      const el = document.createElement('input');
      el.type = 'file'; el.accept = 'image/*'; (el as any).capture = 'environment';
      el.onchange = (e: any) => this.onFileSelect(e);
      el.click();
      return;
    }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
      .then(stream => {
        this.cameraStream = stream;
        this.showCameraModal = true;
        this.cdr.detectChanges();
        // Attach stream after the modal is rendered in the DOM
        setTimeout(() => {
          if (this.cameraVideo?.nativeElement) {
            this.cameraVideo.nativeElement.srcObject = stream;
          }
        }, 50);
      })
      .catch(() => {
        this.snack.open('Camera access denied or not available.', 'Close', { duration: 3000 });
      });
  }

  capturePhoto(): void {
    if (!this.cameraVideo?.nativeElement || !this.cameraStream) return;
    const video = this.cameraVideo.nativeElement;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(video, 0, 0);
    canvas.toBlob(blob => {
      if (!blob) return;
      const file = new File([blob], `photo_${Date.now()}.jpg`, { type: 'image/jpeg' });
      this.selectedFiles.push(file);
      this.previews.push(canvas.toDataURL('image/jpeg'));
      this.closeCamera();
    }, 'image/jpeg', 0.9);
  }

  closeCamera(): void {
    this.cameraStream?.getTracks().forEach(t => t.stop());
    this.cameraStream = null;
    this.showCameraModal = false;
  }

  onFileSelect(e: Event): void {
    const input = e.target as HTMLInputElement;
    if (!input.files) return;
    Array.from(input.files).forEach(f => {
      if (this.selectedFiles.length >= 5) return;
      this.selectedFiles.push(f);
      const reader = new FileReader();
      reader.onload = ev => this.previews.push(ev.target?.result as string);
      reader.readAsDataURL(f);
    });
  }

  removeFile(i: number): void {
    this.selectedFiles.splice(i, 1);
    this.previews.splice(i, 1);
  }

  submit(): void {
    if (this.step1.invalid || !this.lat) {
      this.snack.open('Please fill all fields and pin a location on the map.', 'OK', { duration: 4000 });
      return;
    }
    this.loading = true;
    const fd = new FormData();
    const report = {
      title: this.step1.value.title,
      categoryId: this.step1.value.categoryId,
      description: this.step1.value.description,
      priority: this.step1.value.priority,
      latitude: this.lat,
      longitude: this.lng,
      address: this.address
    };
    fd.append('report', new Blob([JSON.stringify(report)], { type: 'application/json' }));
    this.selectedFiles.forEach(f => fd.append('files', f));

    this.reportService.submit(fd).subscribe({
      next: res => {
        if (res.success) {
          this.snack.open(`Report ${res.data.referenceNo} submitted!`, 'View', { duration: 5000 })
            .onAction().subscribe(() => this.router.navigate(['/citizen/reports', res.data.id]));
          this.router.navigate(['/citizen/my-reports']);
        }
      },
      error: () => {
        this.loading = false;
        this.snack.open('Submission failed. Please try again.', 'Close', { duration: 3000, panelClass: 'snack-error' });
      },
      complete: () => this.loading = false
    });
  }

  getCategoryColor(id: number | null): string {
    return this.categories.find(c => c.id === id)?.colorHex ?? '#283593';
  }
}
