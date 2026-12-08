import { ChangeDetectorRef, Component } from '@angular/core';
import { Backendservice } from '../../services/backendservice';
import { Chart } from 'chart.js';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, FormsModule, HttpClientModule, RouterModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
userCount = 0;
  eventCount = 0;
  bookingCount = 0;

  summaryChart: any;
  pieChart: any;

   // Flags to check if view and data are ready
  viewReady = false;
  dataLoaded = 0;
  


  constructor(private apis: Backendservice,private cdr:ChangeDetectorRef) {}

  ngOnInit(): void {
    this.loadCounts();
  }

  loadCounts(): void {

    this.apis.GetApis('Users/GetAllUser').subscribe((users: any) => {
      this.userCount = (users as any[]).length;
      this.dataLoaded++;
      this.tryRenderCharts();
    this.cdr.detectChanges();     
        });

        this.apis.GetApis('Events/GetAllEvents').subscribe((events: any) => {
          this.eventCount = (events as any[]).length;
          this.dataLoaded++;
      this.tryRenderCharts();
    this.cdr.detectChanges();     

        });

        this.apis.GetApis('EventBooking').subscribe((bookings: any) => {
          this.bookingCount = (bookings as any[]).length;
          this.dataLoaded++;
      this.tryRenderCharts();
    this.cdr.detectChanges();     

    });

  }
  
  ngAfterViewInit(): void {
    this.viewReady = true;
    this.tryRenderCharts();
  }

  tryRenderCharts(): void {
    // Only render when view exists and all data is loaded
    if (this.viewReady && this.dataLoaded === 3) {
      this.renderCharts();
    }
  }

  renderCharts(): void {
    const barCanvas = document.getElementById('summaryChart') as HTMLCanvasElement;
    const pieCanvas = document.getElementById('pieChart') as HTMLCanvasElement;

    if (!barCanvas || !pieCanvas) return;

    // Destroy previous charts if they exist
    if (this.summaryChart) this.summaryChart.destroy();
    if (this.pieChart) this.pieChart.destroy();

    // Bar chart
    this.summaryChart = new Chart(barCanvas, {
      type: 'bar',
      data: {
        labels: ['Users', 'Events', 'Bookings'],
        datasets: [{
          label: 'Total Count',
          data: [this.userCount, this.eventCount, this.bookingCount],
          backgroundColor: ['#0d6efd', '#198754', '#ffc107']
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: false }
        },
        scales: {
          y: { beginAtZero: true }
        }
      }
    });

    // Doughnut chart
    this.pieChart = new Chart(pieCanvas, {
      type: 'doughnut',
      data: {
        labels: ['Users', 'Events', 'Bookings'],
        datasets: [{
          data: [this.userCount, this.eventCount, this.bookingCount],
          backgroundColor: ['#0d6efd', '#198754', '#ffc107']
        }]
      },
      options: { responsive: true }
    });
  }

}