import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { Backendservice } from '../services/backendservice';

@Component({
  selector: 'app-registration',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule, RouterLink],
  templateUrl: './registration.html'
})
export class Registration {
  user = {
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    Id: 0,
    UserType: 'user'
  };

  // At least 8 chars, 1 upper, 1 lower, 1 number, 1 special char
  private passwordRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&.#_-])[A-Za-z\d@$!%*?&.#_-]{8,}$/;

  constructor(private bacService:Backendservice) {}

  register() {
    if (!this.passwordRegex.test(this.user.password)) {
      alert(
        'Password must be at least 8 characters and include uppercase, lowercase, number, and special character'
      );
      return;
    }

    if (this.user.password !== this.user.confirmPassword) {
      alert('Passwords do not match');
      return;
    }
debugger;
    this.bacService.postData('Users/Register', this.user)
      .subscribe({
        next: (response:any) => {
          console.log('Registration successful', response);
          alert('Registration successful');
        },
        error: (error: any) => {
          console.error('Error during registration', error);
          alert('Registration failed');
        }
      });
  }

  
}
