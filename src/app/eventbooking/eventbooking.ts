import { Component, Input, Output, EventEmitter, OnChanges, OnInit, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Backendservice } from '../services/backendservice';
import { Modal } from 'bootstrap';

interface Booking {
  id: number;
  eventId: number;
  userId: number;
  numberOfSeats: number;
  pricePerSeat: number;
  totalAmount: number;
  bookingDate: Date;
  paymentMethod: string;
  paymentAmount: number;
  paymentNumber: string;
  eventName: string;
}

@Component({
  selector: 'app-eventbooking',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './eventbooking.html',
  styleUrls: ['./eventbooking.css']
})
export class Eventbooking implements OnInit {
  @ViewChild('paymentModal') paymentModal!: ElementRef;

  loadingEvent = false;
  serviceFee = 0;
  tax = 0;

  // Payment modal properties
  paymentStep: number = 1;
  verificationCode: string[] = ['', '', '', '', '', ''];
  isProcessingPayment: boolean = false;
  private modalInstance: any;

  booking: Booking = {
    id: 0,
    eventId: 0,
    userId: 0,
    numberOfSeats: 50,
    pricePerSeat: 0,
    totalAmount: 0,
    bookingDate: new Date(),
    paymentMethod: '',
    paymentAmount: 0,
    paymentNumber: '',
    eventName: '',
  };

  constructor(
    private route: ActivatedRoute,
    private http: HttpClient,
    private apis: Backendservice,
    private router: Router
  ) {}

  ngOnInit(): void {
    const eventId = Number(this.route.snapshot.paramMap.get('id'));
    this.booking.eventId = eventId;

    this.loadEventPrice(eventId);
  }

  loadEventPrice(eventId: number): void {
    this.http
      .get<any>(`https://localhost:7265/api/Events/GetEventById/${eventId}`)
      .subscribe({
        next: event => {
          debugger;
          this.booking.eventName = event.eventName;
          this.booking.pricePerSeat = event.ticketPrice;
          this.calculateTotal();
          // Set default payment amount to total
          this.booking.paymentAmount = this.booking.totalAmount;
        },
        error: err => console.error(err)
      });
  }

  increase(): void {
    this.booking.numberOfSeats++;
    this.calculateTotal();
  }

  decrease(): void {
    if (this.booking.numberOfSeats > 1) {
      this.booking.numberOfSeats--;
      this.calculateTotal();
    }
  }

  calculateTotal(): void {
    const basePrice =
      this.booking.numberOfSeats * this.booking.pricePerSeat;

    this.serviceFee = basePrice * 0.05;
    this.tax = basePrice * 0.08;

    this.booking.totalAmount = Math.round(
      basePrice + this.serviceFee + this.tax
    );
    
    // Auto-update payment amount if not set or invalid
    if (!this.booking.paymentAmount || this.paymentAmountInvalid) {
      this.booking.paymentAmount = this.booking.totalAmount;
    }
  }

  // Getter for minimum payment
  get minPayment(): number {
    return Math.ceil(this.booking.totalAmount * 0.3);
  }

  // Getter for payment amount validation
  get paymentAmountInvalid(): boolean {
    if (!this.booking.paymentAmount || this.booking.paymentAmount === null) return true;
    return (
      this.booking.paymentAmount < this.minPayment ||
      this.booking.paymentAmount > this.booking.totalAmount
    );
  }

  // Called when payment method changes
  onPaymentMethodChange(): void {
    // Reset payment number when method changes
    this.booking.paymentNumber = '';
  }

  // Get display name for payment method
  getPaymentMethodName(): string {
    switch (this.booking.paymentMethod) {
      case 'bkash': return 'bKash';
      case 'nagad': return 'Nagad';
      case 'rocket': return 'Rocket';
      // case 'card': return 'Card';
      default: return 'Payment';
    }
  }

  // Get icon for payment method
  getPaymentMethodIcon(): string {
    switch (this.booking.paymentMethod) {
      case 'bkash': return 'bi bi-wallet';
      case 'nagad': return 'bi bi-wallet';
      case 'rocket': return 'bi bi-wallet';
      // case 'card': return 'bi bi-credit-card';
      default: return 'bi bi-cash';
    }
  }

  // Get color class for payment method
  getPaymentMethodColor(): string {
    switch (this.booking.paymentMethod) {
      case 'bkash': return 'text-danger';
      case 'nagad': return 'text-warning';
      case 'rocket': return 'text-purple';
      // case 'card': return 'text-primary';
      default: return 'text-secondary';
    }
  }

  // Get background class for payment method
  getPaymentMethodClass(): string {
    switch (this.booking.paymentMethod) {
      case 'bkash': return 'bg-danger';
      case 'nagad': return 'bg-warning';
      case 'rocket': return 'bg-purple';
      // case 'card': return 'bg-primary';
      default: return 'bg-secondary';
    }
  }

  // Open payment modal
  openPaymentModal(): void {
    if (!this.booking.paymentMethod) {
      alert('Please select a payment method');
      return;
    }

    if (!this.booking.paymentAmount || this.paymentAmountInvalid) {
      alert('Please enter a valid payment amount');
      return;
    }

    this.paymentStep = 1;
    this.verificationCode = ['', '', '', '', '', ''];
    this.isProcessingPayment = false;

    // Initialize and show modal
    if (this.paymentModal) {
      this.modalInstance = new Modal(this.paymentModal.nativeElement);
      this.modalInstance.show();
    }
  }

  // Validate phone number
  isValidPhoneNumber(): boolean {
    if (!this.booking.paymentNumber) return false;
    const phoneRegex = /^01[3-9]\d{8}$/;
    return phoneRegex.test(this.booking.paymentNumber);
  }

  // Go to step 1 (phone number entry)
  goToStep1(): void {
    this.paymentStep = 1;
  }

  // Go to step 2 (verification code)
  goToStep2(): void {
    if (this.isValidPhoneNumber()) {
      this.paymentStep = 2;
      // In real app, you would call an API to send SMS
      console.log(`Mock: Sending verification code to ${this.booking.paymentNumber}`);
      
      // For demo, auto-fill with mock code 123456 after 1 second
      setTimeout(() => {
        this.verificationCode = ['1', '2', '3', '4', '5', '6'];
        // Focus on first input
        const firstInput = document.querySelector('.verification-input') as HTMLInputElement;
        if (firstInput) firstInput.focus();
      }, 1000);
    } else {
      alert('Please enter a valid phone number (11 digits starting with 01)');
    }
  }

  // Handle verification code input
  onCodeInput(index: number, event: any): void {
    const input = event.target;
    const value = input.value;

    // Only allow numbers
    if (!/^\d*$/.test(value)) {
      this.verificationCode[index] = '';
      return;
    }

    // Update the digit
    this.verificationCode[index] = value;

    // Move to next input if current is filled
    if (value && index < 5) {
      const nextInput = document.querySelectorAll('.verification-input')[index + 1] as HTMLInputElement;
      if (nextInput) {
        nextInput.focus();
      }
    }
  }

  // Handle keyboard events in verification code inputs
  onCodeKeyDown(index: number, event: KeyboardEvent): void {
    // Handle backspace
    if (event.key === 'Backspace') {
      if (!this.verificationCode[index] && index > 0) {
        const prevInput = document.querySelectorAll('.verification-input')[index - 1] as HTMLInputElement;
        if (prevInput) {
          prevInput.focus();
        }
      }
    }

    // Handle arrow keys
    if (event.key === 'ArrowLeft' && index > 0) {
      const prevInput = document.querySelectorAll('.verification-input')[index - 1] as HTMLInputElement;
      if (prevInput) {
        prevInput.focus();
      }
    }

    if (event.key === 'ArrowRight' && index < 5) {
      const nextInput = document.querySelectorAll('.verification-input')[index + 1] as HTMLInputElement;
      if (nextInput) {
        nextInput.focus();
      }
    }
  }

  // Check if verification code is complete
  isVerificationCodeComplete(): boolean {
    return this.verificationCode.every(digit => digit !== '');
  }

  // Resend verification code
  resendCode(): void {
    if (!this.isValidPhoneNumber()) {
      alert('Please enter a valid phone number');
      return;
    }

    console.log(`Mock: Resending verification code to ${this.booking.paymentNumber}`);
    alert('Verification code resent! (Demo code: 123456)');

    // Clear current code
    this.verificationCode = ['', '', '', '', '', ''];
    
    // Focus on first input
    const firstInput = document.querySelector('.verification-input') as HTMLInputElement;
    if (firstInput) firstInput.focus();

    // For demo, auto-fill with mock code 123456 after 1 second
    setTimeout(() => {
      this.verificationCode = ['1', '2', '3', '4', '5', '6'];
    }, 1000);
  }

  // Process the payment
  processPayment(): void {
    if (!this.isVerificationCodeComplete()) {
      alert('Please enter the complete verification code');
      return;
    }

    this.isProcessingPayment = true;

    // Mock payment processing delay
    setTimeout(() => {
      this.isProcessingPayment = false;

      // Close modal
      if (this.modalInstance) {
        this.modalInstance.hide();
      }

      // Complete the booking
      this.completeBooking();
    }, 2000);
  }

  // Cancel payment and close modal
  cancelPayment(): void {
    if (this.modalInstance) {
      this.modalInstance.hide();
    }
    this.paymentStep = 1;
    this.verificationCode = ['', '', '', '', '', ''];
    this.isProcessingPayment = false;
  }

  // Original completeBooking function (now called after successful payment)
  completeBooking(): void {
    var user = JSON.parse(localStorage.getItem('user')!);
    this.booking.userId = user.Id;

    if (!this.booking.paymentMethod || !this.booking.paymentNumber) {
      alert('Please select a payment method and enter number');
      return;
    }

    if (this.paymentAmountInvalid || this.booking.paymentAmount === null) {
      alert('Payment amount must be between 30% and 100%');
      return;
    }

    // Set booking date to now
    this.booking.bookingDate = new Date();

    this.apis.postData('EventBooking', this.booking).subscribe((data: any) => {
      alert('Payment successfully taken');

      this.router.navigate(['/booking'], {
        state: {
          booking: this.booking
        }
      });
    });
  }
}