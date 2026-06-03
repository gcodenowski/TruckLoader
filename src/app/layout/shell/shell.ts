import { Component } from '@angular/core';
import { Router, RouterOutlet, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink],
  templateUrl: './shell.html',
  styleUrl: './shell.scss'
})
export class ShellComponent {
  navItems = [
    { label: 'Dashboard', icon: 'ti-layout-dashboard', route: '/dashboard' },
    // Truck data, Loading times, Schedules added as those features land
  ];
  constructor(private auth: AuthService, public router: Router) {}
  isActive(route: string) { return this.router.url === route; }
  logout() { this.auth.logout(); this.router.navigate(['/login']); }
}
