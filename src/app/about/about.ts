import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './about.html',
  styleUrl: './about.css',
})
export class About {
  // optional: if you want to show role-based button text
  role = (localStorage.getItem('userRole') || 'user').toLowerCase();

  get dashboardLink(): any[] {
    return this.role === 'admin' ? ['/admin/dashboard'] : ['/'];
  }
}
