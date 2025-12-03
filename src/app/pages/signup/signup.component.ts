
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { firstValueFrom, filter, timeout } from 'rxjs';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.css']
})
export class SignupComponent {
  error = '';
  form: FormGroup;
  loading = false;

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  async onSubmit() {
    if (this.form.invalid) {
      console.log(" Form is invalid");
      return;
    }

    this.error = '';
    this.loading = true;

    const { email, password } = this.form.value;
    console.log(" Trying to sign up with email:", email);

    try {
    
      const result = await this.auth.signup(email!, password!);
      console.log(" Firebase signup success!");
      console.log("UserCredential result:", result);

      
      console.log("Waiting for auth state...");
      try {
        const user = await firstValueFrom(
          this.auth.user$.pipe(filter(u => !!u), timeout({ each: 5000 }))
        );
        console.log(" Auth state received:", user);
      } catch (authStateErr) {
        console.warn("Auth state not ready yet:", authStateErr);
      }

      
      console.log("➡ Navigating to /dashboard ...");
      await this.router.navigateByUrl('/dashboard');
      console.log(" Navigation completed!");

    } catch (err: any) {
      console.error(" Signup error:", err);
      this.error = err?.message || "Signup failed";
    } finally {
      this.loading = false;
    }
  }
}
