import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  stats = {
    totalEmployees: 24,
    totalTasks: 156,
    completedTasks: 89,
    pendingTasks: 67
  };

  currentUser: any = { name: 'Admin User' };
  today: Date = new Date();

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.loadStats();
  }

  loadStats(): void {
    // TODO: Implement API call to get dashboard stats
    this.stats = {
      totalEmployees: 12,
      totalTasks: 45,
      completedTasks: 32,
      pendingTasks: 13
    };
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }
}
