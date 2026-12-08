import { Component} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { Backendservice } from '../services/backendservice';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule, RouterLink],
  templateUrl: './login.html'
})
export class Login {
  user = {
    email: '',
    password: ''
  };

  constructor(
  private bacService: Backendservice,
  private router: Router
) {}

login() {
  if (!this.user.email || !this.user.password) {
    alert('Email and password are required');
    return;
  }
debugger;
  this.bacService.postData('Users/Login', this.user)
    .subscribe({
      next: (response: any) => {
        console.log('Login successful', response);
        alert('Login successful');
  localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('userRole', response.userType || response.usertype || response.UserType);

        const role = localStorage.getItem('userRole');
        debugger;
        localStorage.setItem('user',JSON.stringify(response))
       
if (!role) {
  alert('User type not found');
  return;
}

if (role.toLowerCase() === 'admin') {
  this.router.navigate(['/admin']);
} else {
  this.router.navigate(['/home']);
}
      },
      error: (error: any) => {
        console.error('Login failed', error);
        alert(error.error || 'Login failed');
      }
    });
}


}

