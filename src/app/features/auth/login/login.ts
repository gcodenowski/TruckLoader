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

  userName = signal("");
  password = signal("");

  readonly loading = this.auth.loading;
  readonly error = this.auth.error;
  //effect to redirect to dashboard if already logged in
  constructor() {
    effect(() => {
      if (this.auth.loggedIn()) this.router.navigate(["/dashboard"]);
    });
  }
  //submit function to call login method of auth service
  submit() {
    this.auth.clearError();

    if (!this.userName()) {
      this.auth.setError("Username is required");
      return;
    }

    if (!this.password()) {
      this.auth.setError("Password is required");
      return;
    }

    this.auth.login(this.userName(), this.password());
  }
}
