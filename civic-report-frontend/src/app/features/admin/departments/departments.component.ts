import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { DepartmentService } from '../../../core/services/department.service';
import { AdminService } from '../../../core/services/admin.service';
import { CategoryService } from '../../../core/services/category.service';
import { Department, Category } from '../../../core/models/report.model';

@Component({
  selector: 'app-departments',
  templateUrl: './departments.component.html',
  styleUrls: ['./departments.component.scss']
})
export class DepartmentsComponent implements OnInit {
  departments: Department[] = [];
  categories: Category[] = [];
  staffMap: Record<number, any[]> = {};
  loading = true;
  activeTab = 0;

  deptForm = this.fb.group({
    name:        ['', [Validators.required, Validators.maxLength(100)]],
    description: [''],
    email:       ['', Validators.email],
    phone:       [''],
    headName:    ['']
  });
  editingDept: Department | null = null;
  savingDept = false;
  showDeptForm = false;

  staffForm = this.fb.group({
    departmentId: [null as number | null, Validators.required],
    fullName:     ['', Validators.required],
    email:        ['', [Validators.required, Validators.email]],
    password:     ['', [Validators.required, Validators.minLength(6)]],
    phone:        ['']
  });
  savingStaff = false;
  showStaffForm = false;

  catForm = this.fb.group({
    name:        ['', Validators.required],
    description: [''],
    colorHex:    ['#3B82F6']
  });
  savingCat = false;
  showCatForm = false;

  constructor(
    private fb: FormBuilder,
    private deptService: DepartmentService,
    private adminService: AdminService,
    private catService: CategoryService,
    private snack: MatSnackBar
  ) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.deptService.getAll().subscribe(r => {
      if (r.success) this.departments = r.data;
      this.loading = false;
    });
    this.catService.getAll().subscribe(r => { if (r.success) this.categories = r.data; });
  }

  editDept(d: Department): void {
    this.editingDept = d;
    this.deptForm.patchValue(d);
    this.showDeptForm = true;
  }

  saveDept(): void {
    if (this.deptForm.invalid) return;
    this.savingDept = true;
    const call = this.editingDept
      ? this.deptService.update(this.editingDept.id, this.deptForm.value as any)
      : this.deptService.create(this.deptForm.value as any);
    call.subscribe({
      next: res => {
        if (res.success) {
          this.snack.open(this.editingDept ? 'Department updated' : 'Department created', '', { duration: 2500 });
          this.cancelDeptForm(); this.load();
        }
      },
      error: e => this.snack.open(e.error?.message ?? 'Error', 'Close', { duration: 3000, panelClass: 'snack-error' }),
      complete: () => this.savingDept = false
    });
  }

  toggleDept(id: number): void {
    this.deptService.toggle(id).subscribe(() => this.load());
  }

  cancelDeptForm(): void { this.showDeptForm = false; this.editingDept = null; this.deptForm.reset(); }

  openStaffForm(): void { this.showStaffForm = !this.showStaffForm; this.staffForm.reset({ phone: '' }); }
  cancelStaffForm(): void { this.showStaffForm = false; this.staffForm.reset({ phone: '' }); }

  saveStaff(): void {
    if (this.staffForm.invalid) return;
    this.savingStaff = true;
    this.adminService.createStaff(this.staffForm.value as any).subscribe({
      next: res => {
        if (res.success) {
          this.snack.open('Staff member created', '', { duration: 2500 });
          this.staffForm.reset({ phone: '' });
          this.showStaffForm = false;
          this.savingStaff = false;
        }
      },
      error: e => {
        this.snack.open(e.error?.message ?? 'Error creating staff', 'Close', { duration: 3000, panelClass: 'snack-error' });
        this.savingStaff = false;
      }
    });
  }

  saveCat(): void {
    if (this.catForm.invalid) return;
    this.savingCat = true;
    this.catService.create(this.catForm.value as any).subscribe({
      next: res => {
        if (res.success) {
          this.snack.open('Category created', '', { duration: 2500 });
          this.catForm.reset({ colorHex: '#3B82F6' });
          this.showCatForm = false; this.load();
        }
      },
      error: e => this.snack.open(e.error?.message ?? 'Error', 'Close', { duration: 3000, panelClass: 'snack-error' }),
      complete: () => this.savingCat = false
    });
  }

  toggleCat(id: number): void {
    this.catService.toggle(id).subscribe(() => this.load());
  }
}
