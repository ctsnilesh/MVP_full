import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {
  form = this.fb.group({
    email:    ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });
  loading = false;
  hidePass = true;
  activeDemo: 'citizen' | 'staff' | 'admin' | null = null;

  private demoAccounts = {
    citizen: { email: 'citizen@demo.com', password: 'Demo@1234'  },
    staff:   { email: 'staff@city.gov',   password: 'Staff@1234' },
    admin:   { email: 'admin@city.gov',   password: 'Admin@1234' }
  };

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private snack: MatSnackBar
  ) {}

  ngOnInit(): void {
    if (this.route.snapshot.queryParams['expired']) {
      this.snack.open('Session expired — please log in again', 'OK', {
        duration: 5000, panelClass: 'snack-warn'
      });
    }
  }

  fillDemo(role: 'citizen' | 'staff' | 'admin'): void {
    this.activeDemo = role;
    const acc = this.demoAccounts[role];
    this.form.setValue({ email: acc.email, password: acc.password });
    // Auto-submit after a brief visual delay so user sees the fill
    setTimeout(() => this.submit(), 300);
  }

  submit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    const { email, password } = this.form.value;
    this.auth.login(email!, password!).subscribe({
      next: res => {
        if (res.success) {
          const role = res.data.role;
          this.router.navigate([role === 'CITIZEN' ? '/citizen/dashboard' : '/admin/dashboard']);
        }
      },
      error: () => {
        this.loading = false;
        this.snack.open('Invalid email or password', 'Close', { duration: 3000, panelClass: 'snack-error' });
      },
      complete: () => this.loading = false
    });
  }
}
