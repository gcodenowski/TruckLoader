import { Injectable, signal } from "@angular/core";
import { HttpClient } from "@angular/common/http";

@Injectable({ providedIn: "root" })
export class AuthService {
  private _loggedIn = signal(false);
  private _loading = signal(false);
  private _error = signal("");

  readonly loggedIn = this._loggedIn.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  setError(message: string) {
    this._error.set(message);
  }

  clearError() {
    this._error.set("");
  }

  private readonly API = "";

  constructor(private http: HttpClient) {}

  login(email: string, password: string): void {
    this._loading.set(true);
    this._error.set("");
    //removing auth
    this._loggedIn.set(true);
    this._loading.set(false);
    // this.http.post<{ token: string }>(`${this.API}/auth/login`, { email, password })
    //   .subscribe({
    //     next: (response) => {
    //       localStorage.setItem('token', response.token);
    // this._loggedIn.set(true);
    // this._loading.set(false);
    //     },
    //     error: () => {
    //       this._error.set('Invalid email or password');
    //       this._loggedIn.set(false);
    //       this._loading.set(false);
    //     }
    //   });
  }

  logout() {
    localStorage.removeItem("token");
    this._loggedIn.set(false);
  }
}
