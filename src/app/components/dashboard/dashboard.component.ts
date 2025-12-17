import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { UserService, User } from '../../services/user.service';

interface DashboardStats {
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
  adminCount: number;
  userCount: number;
  guestCount: number;
}

type ViewMode = 'cards' | 'list' | 'table';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit, OnDestroy {
  users: User[] = [];
  stats: DashboardStats = {
    totalUsers: 0,
    activeUsers: 0,
    inactiveUsers: 0,
    adminCount: 0,
    userCount: 0,
    guestCount: 0
  };
  
  viewMode: ViewMode = 'cards';
  loading = true;
  showCreateForm = false;
  
  private destroy$ = new Subject<void>();

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadDashboardData(): void {
    this.loading = true;
    this.userService.getUsers()
      .pipe(takeUntil(this.destroy$))
      .subscribe(users => {
        this.users = users;
        this.calculateStats(users);
        this.loading = false;
      });
  }

  calculateStats(users: User[]): void {
    this.stats = {
      totalUsers: users.length,
      activeUsers: users.filter(u => u.isActive).length,
      inactiveUsers: users.filter(u => !u.isActive).length,
      adminCount: users.filter(u => u.role === 'admin').length,
      userCount: users.filter(u => u.role === 'user').length,
      guestCount: users.filter(u => u.role === 'guest').length
    };
  }

  setViewMode(mode: ViewMode): void {
    this.viewMode = mode;
  }

  toggleCreateForm(): void {
    this.showCreateForm = !this.showCreateForm;
  }

  onUserCreated(user: User): void {
    this.showCreateForm = false;
  }

  getRecentUsers(): User[] {
    return [...this.users]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  }

  getActivePercentage(): number {
    if (this.stats.totalUsers === 0) return 0;
    return Math.round((this.stats.activeUsers / this.stats.totalUsers) * 100);
  }

  trackByUserId(index: number, user: User): number {
    return user.id;
  }
}
