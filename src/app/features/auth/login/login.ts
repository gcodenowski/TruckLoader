import { Component, effect, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { Router } from "@angular/router";
import { AuthService } from "../../../core/services/auth";

@Component({
  selector: "app-login",
  standalone: true,
  imports: [FormsModule],
  templateUrl: "./login.html",
  styleUrl: "./login.scss",
})
export class LoginComponent {
  //injecting AuthService and Router using inject function
  private auth = inject(AuthService);
  private router = inject(Router);

  email = signal("");
  password = signal("");

  readonly loading = this.auth.loading;
  readonly error = this.auth.error;
  //effect to redirect to dashboard if already logged in
  constructor() {
    effect(() => {
      if (this.auth.loggedIn()) this.router.navigate(["/dashboard"]);
    });
  }
  //basic email validation
  private isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
  //submit function to call login method of auth service
  submit() {
    this.auth.clearError();

    if (!this.email()) {
      this.auth.setError("Email is required");
      return;
    }

    if (!this.isValidEmail(this.email())) {
      this.auth.setError("Invalid email");
      return;
    }

    if (!this.password()) {
      this.auth.setError("Password is required");
      return;
    }

    this.auth.login(this.email(), this.password());
  }
}
