import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms';
import { UserService, User } from '../../services/user.service';

@Component({
  selector: 'app-user-form',
  templateUrl: './user-form.component.html',
  styleUrls: ['./user-form.component.scss']
})
export class UserFormComponent implements OnInit {
  @Output() userCreated = new EventEmitter<User>();
  
  userForm: FormGroup<{
    name: FormControl<string>;
    email: FormControl<string>;
    role: FormControl<'admin' | 'user' | 'guest'>;
    isActive: FormControl<boolean>;
  }>;
  
  isSubmitting = false;
  submitError: string | null = null;
  submitSuccess = false;

  roles: { value: 'admin' | 'user' | 'guest'; label: string }[] = [
    { value: 'admin', label: 'Administrator' },
    { value: 'user', label: 'Regular User' },
    { value: 'guest', label: 'Guest' }
  ];

  constructor(
    private fb: FormBuilder,
    private userService: UserService
  ) {
    this.userForm = this.fb.group({
      name: this.fb.nonNullable.control('', [Validators.required, Validators.minLength(2)]),
      email: this.fb.nonNullable.control('', [Validators.required, Validators.email]),
      role: this.fb.nonNullable.control<'admin' | 'user' | 'guest'>('user', [Validators.required]),
      isActive: this.fb.nonNullable.control(true)
    });
  }

  ngOnInit(): void {}

  get nameControl(): FormControl<string> {
    return this.userForm.controls.name;
  }

  get emailControl(): FormControl<string> {
    return this.userForm.controls.email;
  }

  get roleControl(): FormControl<'admin' | 'user' | 'guest'> {
    return this.userForm.controls.role;
  }

  getErrorMessage(controlName: 'name' | 'email' | 'role'): string {
    const control = this.userForm.controls[controlName];
    
    if (control.hasError('required')) {
      return `${controlName.charAt(0).toUpperCase() + controlName.slice(1)} is required`;
    }
    if (control.hasError('email')) {
      return 'Please enter a valid email address';
    }
    if (control.hasError('minlength')) {
      return `${controlName.charAt(0).toUpperCase() + controlName.slice(1)} must be at least 2 characters`;
    }
    return '';
  }

  onSubmit(): void {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.submitError = null;
    this.submitSuccess = false;

    const formValue = this.userForm.getRawValue();
    
    this.userService.addUser({
      name: formValue.name,
      email: formValue.email,
      role: formValue.role,
      isActive: formValue.isActive
    }).subscribe({
      next: (user) => {
        this.isSubmitting = false;
        this.submitSuccess = true;
        this.userCreated.emit(user);
        this.resetForm();
        
        setTimeout(() => {
          this.submitSuccess = false;
        }, 3000);
      },
      error: (error) => {
        this.isSubmitting = false;
        this.submitError = 'Failed to create user. Please try again.';
        console.error('Error creating user:', error);
      }
    });
  }

  resetForm(): void {
    this.userForm.reset({
      name: '',
      email: '',
      role: 'user',
      isActive: true
    });
  }
}
