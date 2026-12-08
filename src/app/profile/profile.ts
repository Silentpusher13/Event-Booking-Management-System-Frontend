import { CommonModule, Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Backendservice } from '../services/backendservice';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile implements OnInit {

  user: any = {
    id: 0,
    fullName: '',
    email: '',
    usertype: '',
  };

  

  constructor(private bacService: Backendservice, private router: Router, private location: Location) {}

 goBack(): void {
  // if there is history, go back
  if (window.history.length > 1) {
    this.location.back();
    return;
  }

  // fallback if no history
  const role = (localStorage.getItem('userRole') || this.user?.usertype || '').toLowerCase();
  this.router.navigate([role === 'admin' ? '/admin/dashboard' : '/']);
}


  ngOnInit(): void {
    const userStr = localStorage.getItem('user');

    if (!userStr) {
      console.error('User not found in localStorage');
      return;
    }

    let savedUser: any;
    try {
      savedUser = JSON.parse(userStr);
    } catch (e) {
      console.error('Invalid user JSON in localStorage:', userStr);
      return;
    }

    // ✅ support different id key names
    const id = savedUser.id ?? savedUser.Id ?? savedUser.userId ?? savedUser.UserId;

    if (!id) {
      console.error('User id not found inside localStorage.user:', savedUser);
      return;
    }

    this.bacService.GetApis(`Users/GetUser/${id}`).subscribe({
      next: (res: any) => {
        // ✅ Map response to your HTML fields
        this.user = {
          id: res.Id ?? res.id ?? 0,
          fullName: res.FullName ?? res.fullName ?? '',
          email: res.Email ?? res.email ?? '',
          usertype: res.usertype ?? res.Usertype ?? res.UserType ?? localStorage.getItem('userRole') ?? '',
        };
      },
      error: (err: any) => {
        console.error('Error fetching user:', err);
      },
    });
  }
}
