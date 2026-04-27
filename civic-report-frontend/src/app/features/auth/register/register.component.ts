import { Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['../login/login.component.scss']
})
export class RegisterComponent {
  form = this.fb.group({
    fullName: ['', [Validators.required, Validators.minLength(2)]],
    email:    ['', [Validators.required, Validators.email]],
    phone:    [''],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });
  loading = false;
  hidePass = true;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
    private snack: MatSnackBar
  ) {}

  submit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.auth.register(this.form.value as any).subscribe({
      next: res => {
        if (res.success) {
          this.snack.open('Account created! Please sign in.', 'OK', { duration: 3000 });
          this.router.navigate(['/auth/login']);
        }
      },
      error: err => {
        this.loading = false;
        this.snack.open(err.error?.message ?? 'Registration failed', 'Close', { duration: 4000, panelClass: 'snack-error' });
      },
      complete: () => this.loading = false
    });
  }
}
