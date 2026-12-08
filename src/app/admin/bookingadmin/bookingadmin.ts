import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Backendservice } from '../../services/backendservice';
import { Router, RouterModule } from '@angular/router';
import { Modal } from 'bootstrap';

@Component({
  selector: 'app-bookingadmin',
  imports: [CommonModule, FormsModule, HttpClientModule, RouterModule],
  templateUrl: './bookingadmin.html',
  styleUrl: './bookingadmin.css',
})
export class BookingAdmin implements OnInit {

  bookings: any[] = [];
  loading = true;
  

   // Payment modal
  selectedBooking: any = null;
  paymentAmount: number = 0;
  paymentMethod: string = '';
  paymentNumber: string = '';
  private modal!: Modal;
  private paymentModal!: Modal;
  constructor(private apis: Backendservice, private router: Router) {}

  ngOnInit(): void {
    this.loadBookings();
  }

  loadBookings(): void {
    this.apis.GetApis('EventBooking').subscribe({
      next: (data: any) => {
        this.bookings = data;
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }
  // Open payment modal
  paymentBooking(booking: any): void {
    this.selectedBooking = booking;
    this.paymentAmount = this.getDueAmount(booking.totalAmount ,booking.paymentAmount) 
    this.paymentMethod = ''; 
     const modalEl = document.getElementById('paymentModal');
    if (!modalEl) return;

    this.paymentModal = new Modal(modalEl);
    this.paymentModal.show();
    debugger;
  }

 

  deleteBooking(id: number): void {
    if (!confirm('Are you sure you want to delete this booking?')) return;

    this.apis.deleteData('EventBooking', id).subscribe(() => {
      this.bookings = this.bookings.filter(b => b.id !== id);
    });
  }
  getDueAmount(totalAmount:number,paymentAmount:number){
    return totalAmount - paymentAmount

  }

 




  openPaymentModal(): void {
    const el = document.getElementById('paymentModal');
    if (!el) return;

    this.modal = new Modal(el);
    this.modal.show();
  }

  closeModal(): void {
    this.modal?.hide();
  }

  openPaymentNumber(number: string) {
  alert(`Send ${this.paymentAmount} BDT to ${number}`);
}

 // This method will be called when Pay button is clicked
  processPayment() {
  if (!this.paymentAmount || !this.paymentMethod) {
    alert('Please enter amount and select a payment method.');
    return;
  }

  if (this.paymentMethod !== 'cash' && !this.paymentNumber) {
    alert('Please enter your payment number.');
    return;
  }

  if (!this.selectedBooking) {
    alert('No booking selected.');
    return;
  }

  const paymentData = {
  paymentAmount: this.paymentAmount,
  paymentMethod: this.paymentMethod,
  paymentNumber: this.paymentNumber // only filled if method is not cash
};

debugger

  // Call API with booking-specific data
  const bookingId = this.selectedBooking.id;
  this.apis.putData(`EventBooking`,paymentData,this.selectedBooking.id).subscribe({
    
    next: (data: any) => {
      // If backend returns updated bookings, update them
      this.loadBookings(); // safer than assuming response has all bookings
      alert('Payment successful!');
      this.closePaymentModal();
    },
    error: (err) => {
      console.error(err);
      alert('Payment failed!');
    }
  });
}



  closePaymentModal() {
   const modalEl = document.getElementById('paymentModal');
  if (modalEl) {
    // Check if a Bootstrap modal instance exists
    const modal = Modal.getInstance(modalEl);
    if (modal) {
      modal.hide(); // hide it
    } else {
      // create instance if it doesn't exist
      new Modal(modalEl).hide();
    }
  }
  }

}