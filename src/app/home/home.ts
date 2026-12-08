import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Backendservice } from '../services/backendservice';
import { Router, RouterLink } from '@angular/router';

export interface EventModel {
  id: number;
  eventName: string;
  description: string;
  location: string;
  eventDate: string;
  ticketPrice: number;
}


@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './home.html',
  styleUrls: ['./home.css'],
})
export class Home implements OnInit {

  events: any[] = [];
  loading = false;

  constructor(private bacService: Backendservice, private router: Router) {}

  ngOnInit(): void {
    this.getAllEvents();
  }

  getAllEvents(): void {
    this.loading = true;

    this.bacService.GetApis('Events/GetAllEvents')
      .subscribe({
        next: (res: any) => {
          debugger;
          console.table(res);
          this.events = res;
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        }
      });
  }

   bookEvent(eventId: number): void {
  this.router.navigate(['/eventbooking', eventId]);
}

}
