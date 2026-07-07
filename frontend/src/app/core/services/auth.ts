import { Injectable, signal } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { AuthResponse } from "../models";

@Injectable({ providedIn: "root" })
export class AuthService {
  private _loggedIn = signal(false);
  private _loading = signal(false);
  private _error = signal("");

  readonly loggedIn = this._loggedIn.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  //method to set the error message in the signal for displaying in the UI
  setError(message: string) {
    this._error.set(message);
  }
  //method to clear the error message in the signal
  clearError() {
    this._error.set("");
  }
  //base url for the API
  private readonly API = "http://localhost:3000";
  // hhtp client is injected in the constructor to make API calls
  constructor(private http: HttpClient) {
    // Check if token exists in local storage to set the initial loggedIn state
    const token = localStorage.getItem("token");
    this._loggedIn.set(token !== null && token !== "");
  }
  //login  method to authenticate user and set the loggedIn state based on the response
  login(email: string, password: string): void {
    this._loading.set(true);
    this._error.set("");
    //  this._loggedIn.set(true);
    //       this._loading.set(false);
    // API call to authenticate user
    this.http
      .post<AuthResponse>(`${this.API}/api/v1/user/auth`, {
        username: email,
        password,
      })
      .subscribe({
        // On successful login, store the token in local storage and update the loggedIn state
        next: (response) => {
          localStorage.setItem("token", response.result.token);
          this._loggedIn.set(true);
          this._loading.set(false);
        },
        error: (error) => {
          // On error, log the error and update the error state
          console.error("Login error:", error);
          this._error.set("Invalid username or password");
          this._loggedIn.set(false);
          this._loading.set(false);
        },
      });
  }
  //logout method to clear the token from local storage and set the loggedIn state to false
  logout() {
    localStorage.removeItem("token");
    this._loggedIn.set(false);
  }
}
