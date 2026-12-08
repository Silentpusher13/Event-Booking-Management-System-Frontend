import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { Backendservice } from '../../services/backendservice';

export interface User {
  id?: number;
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  userType: string;
}


@Component({
  selector: 'app-useradmin',
  standalone: true,
  templateUrl: './useradmin.html',
  imports: [CommonModule, FormsModule, HttpClientModule],
})
export class AdminUsers implements OnInit {

  users: User[] = [];
  loading = false;
  errorMessage = '';

  constructor(private bacService: Backendservice) {}

  ngOnInit(): void {
    this.getAllUsers();
  }

  getAllUsers(): void {
    this.loading = true;

    this.bacService.GetApis('Administrator/Users')
  .subscribe({
    next: (response: any) => {
      this.users = response;
      this.loading = false;
    },
    error: (error) => {
      this.loading = false;
    }
  });
  }

  DeleteUser(id: number | undefined) {
  if (!confirm('Are you sure you want to delete this user?')) {
    return;
  }

  this.bacService.deleteData(`Administrator/Users`,id).subscribe({
    next: () => {
      alert('User deleted successfully');
      this.getAllUsers(); // refresh list
    },
    error: (err) => {
      console.error(err);
      alert('Failed to delete user');
    }
  });
}

  UpdateUser(id: number | undefined, userData: any) {
  if (!id) {
    return;
  }

  if (!confirm('Are you sure you want to update this user?')) {
    return;
  }

  this.loading = true;

  // this.bacService.putData(`Administrator/Users/${id}`, userData)
  //   .subscribe({
  //     next: () => {
  //       alert('User updated successfully');
  //       this.loading = false;
  //       this.getAllUsers(); // refresh list
  //     },
  //     error: (err) => {
  //       console.error(err);
  //       this.loading = false;
  //       alert('Failed to update user');
  //     }
  //   });
}

}
