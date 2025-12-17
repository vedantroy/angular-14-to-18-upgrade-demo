import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { UserService, User } from '../../services/user.service';

@Component({
  selector: 'app-user-list',
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.scss']
})
export class UserListComponent implements OnInit, OnDestroy {
  users: User[] = [];
  loading = true;
  selectedUser: User | null = null;
  filterRole: string = 'all';
  
  displayedColumns: string[] = ['id', 'name', 'email', 'role', 'status', 'actions'];
  
  private destroy$ = new Subject<void>();

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadUsers(): void {
    this.loading = true;
    this.userService.getUsers()
      .pipe(takeUntil(this.destroy$))
      .subscribe(users => {
        this.users = users;
        this.loading = false;
      });
  }

  selectUser(user: User): void {
    this.selectedUser = user;
  }

  deleteUser(user: User): void {
    if (confirm(`Are you sure you want to delete ${user.name}?`)) {
      this.userService.deleteUser(user.id)
        .pipe(takeUntil(this.destroy$))
        .subscribe();
    }
  }

  toggleUserStatus(user: User): void {
    this.userService.updateUser(user.id, { isActive: !user.isActive })
      .pipe(takeUntil(this.destroy$))
      .subscribe();
  }

  get filteredUsers(): User[] {
    if (this.filterRole === 'all') {
      return this.users;
    }
    return this.users.filter(user => user.role === this.filterRole);
  }

  getRoleBadgeClass(role: string): string {
    switch (role) {
      case 'admin':
        return 'badge-admin';
      case 'user':
        return 'badge-user';
      case 'guest':
        return 'badge-guest';
      default:
        return '';
    }
  }

  trackByUserId(index: number, user: User): number {
    return user.id;
  }
}
