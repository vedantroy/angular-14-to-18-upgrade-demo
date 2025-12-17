import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'user' | 'guest';
  isActive: boolean;
  createdAt: Date;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private users: User[] = [
    { id: 1, name: 'John Doe', email: 'john@example.com', role: 'admin', isActive: true, createdAt: new Date('2023-01-15') },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'user', isActive: true, createdAt: new Date('2023-02-20') },
    { id: 3, name: 'Bob Johnson', email: 'bob@example.com', role: 'user', isActive: false, createdAt: new Date('2023-03-10') },
    { id: 4, name: 'Alice Brown', email: 'alice@example.com', role: 'guest', isActive: true, createdAt: new Date('2023-04-05') },
    { id: 5, name: 'Charlie Wilson', email: 'charlie@example.com', role: 'user', isActive: true, createdAt: new Date('2023-05-12') }
  ];

  private usersSubject = new BehaviorSubject<User[]>(this.users);

  getUsers(): Observable<User[]> {
    return this.usersSubject.asObservable();
  }

  getUserById(id: number): Observable<User | undefined> {
    const user = this.users.find(u => u.id === id);
    return of(user).pipe(delay(300));
  }

  addUser(user: Omit<User, 'id' | 'createdAt'>): Observable<User> {
    const newUser: User = {
      ...user,
      id: Math.max(...this.users.map(u => u.id)) + 1,
      createdAt: new Date()
    };
    this.users.push(newUser);
    this.usersSubject.next([...this.users]);
    return of(newUser).pipe(delay(300));
  }

  updateUser(id: number, updates: Partial<User>): Observable<User | undefined> {
    const index = this.users.findIndex(u => u.id === id);
    if (index !== -1) {
      this.users[index] = { ...this.users[index], ...updates };
      this.usersSubject.next([...this.users]);
      return of(this.users[index]).pipe(delay(300));
    }
    return of(undefined);
  }

  deleteUser(id: number): Observable<boolean> {
    const index = this.users.findIndex(u => u.id === id);
    if (index !== -1) {
      this.users.splice(index, 1);
      this.usersSubject.next([...this.users]);
      return of(true).pipe(delay(300));
    }
    return of(false);
  }

  getActiveUsersCount(): number {
    return this.users.filter(u => u.isActive).length;
  }

  getUsersByRole(role: string): User[] {
    return this.users.filter(u => u.role === role);
  }
}
