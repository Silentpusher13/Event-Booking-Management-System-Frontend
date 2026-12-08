import { Component, OnInit, ElementRef, ViewChild } from '@angular/core';
import { Backendservice } from '../services/backendservice';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Modal } from 'bootstrap';

@Component({
  selector: 'app-booking',
  imports: [CommonModule, FormsModule],
  templateUrl: './booking.html',
  styleUrl: './booking.css',
})
export class Booking implements OnInit {
  @ViewChild('paymentModal') paymentModal!: ElementRef;

  bookings: any = [];
  loading = true;
  
  booking = {
  newPaymentNumber: ''
};

  // Payment modal properties
  paymentStep: number = 1;
  verificationCode: string[] = ['', '', '', '', '', ''];
  isProcessingPayment: boolean = false;
  selectedBooking: any = null;
  private modalInstance: any;

  constructor(private apis: Backendservice) {}

  ngOnInit(): void {
    const user = JSON.parse(localStorage.getItem('user')!);
    this.loadBookings(user.Id);
  }

  loadBookings(userId: number): void {
    this.apis
      .GetApis(`EventBooking/user/${userId}`)
      .subscribe({
        next: (data: any) => {
          this.bookings = data.map((booking: any) => ({
            ...booking,
            newPaymentMethod: '',
            newPaymentAmount: null,
            newPaymentNumber: ''
          }));
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        }
      });
  }

  getDueAmount(totalAmount: number, paymentAmount: number): number {
    return Math.max(0, totalAmount - paymentAmount);
  }

  getMinPayment(totalAmount: number): number {
    return Math.ceil(totalAmount * 0.3);
  }

  isPaymentAmountInvalid(booking: any): boolean {
    if (!booking.newPaymentAmount || booking.newPaymentAmount === null) return false;
    
    const dueAmount = this.getDueAmount(booking.totalAmount, booking.paymentAmount);
    const minPayment = this.getMinPayment(booking.totalAmount);
    
    return (
      booking.newPaymentAmount < minPayment ||
      booking.newPaymentAmount > dueAmount
    );
  }

  onPaymentMethodChange(booking: any): void {
    // Reset payment number when method changes
    booking.newPaymentNumber = '';
  }

  // Open payment modal for specific booking
  openPaymentModal(booking: any): void {
    if (!booking.newPaymentMethod) {
      alert('Please select a payment method');
      return;
    }

    if (!booking.newPaymentAmount || this.isPaymentAmountInvalid(booking)) {
      alert('Please enter a valid payment amount');
      return;
    }

    this.selectedBooking = booking;
    this.paymentStep = 1;
    this.verificationCode = ['', '', '', '', '', ''];
    this.isProcessingPayment = false;

    // Initialize and show modal
    if (this.paymentModal) {
      this.modalInstance = new Modal(this.paymentModal.nativeElement);
      this.modalInstance.show();
    }
  }

  // Get display name for payment method
  getPaymentMethodName(): string {
    if (!this.selectedBooking) return 'Payment';
    
    switch (this.selectedBooking.newPaymentMethod) {
      case 'bkash': return 'bKash';
      case 'nagad': return 'Nagad';
      case 'rocket': return 'Rocket';
      default: return 'Payment';
    }
  }

  // Get icon for payment method
  getPaymentMethodIcon(): string {
    if (!this.selectedBooking) return 'bi bi-cash';
    
    switch (this.selectedBooking.newPaymentMethod) {
      case 'bkash': return 'bi bi-wallet';
      case 'nagad': return 'bi bi-wallet';
      case 'rocket': return 'bi bi-wallet';
      default: return 'bi bi-cash';
    }
  }

  // Get color class for payment method
  getPaymentMethodColor(): string {
    if (!this.selectedBooking) return 'text-secondary';
    
    switch (this.selectedBooking.newPaymentMethod) {
      case 'bkash': return 'text-danger';
      case 'nagad': return 'text-warning';
      case 'rocket': return 'text-purple';
      default: return 'text-secondary';
    }
  }

  // Get background class for payment method
  getPaymentMethodClass(): string {
    if (!this.selectedBooking) return 'bg-secondary';
    
    switch (this.selectedBooking.newPaymentMethod) {
      case 'bkash': return 'bg-danger';
      case 'nagad': return 'bg-warning';
      case 'rocket': return 'bg-purple';
      default: return 'bg-secondary';
    }
  }

  // Validate phone number
  isValidPhoneNumber(): boolean {
    if (!this.selectedBooking?.newPaymentNumber) return false;
    const phoneRegex = /^01[3-9]\d{8}$/;
    return phoneRegex.test(this.selectedBooking.newPaymentNumber);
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
      console.log(`Mock: Sending verification code to ${this.selectedBooking.newPaymentNumber}`);
      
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

    console.log(`Mock: Resending verification code to ${this.selectedBooking.newPaymentNumber}`);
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

      // Update the booking with new payment
      this.updateBookingPayment();
    }, 2000);
  }

  // Update booking payment after successful payment
  updateBookingPayment(): void {
    if (!this.selectedBooking) return;

    // Calculate new payment amount
    const newTotalPaid = this.selectedBooking.paymentAmount + this.selectedBooking.newPaymentAmount;
    
    // Create payment update object
    const paymentUpdate = {
      bookingId: this.selectedBooking.id,
      paymentMethod: this.selectedBooking.newPaymentMethod,
      paymentAmount: this.selectedBooking.newPaymentAmount,
      paymentNumber: this.selectedBooking.newPaymentNumber,
      totalPaid: newTotalPaid
    };

    // Call API to update payment
    this.apis.putData(`EventBooking`,paymentUpdate,this.selectedBooking.id).subscribe({
      next: (response: any) => {
        alert('Payment successfully processed!');
        
        // Update local booking data
        this.selectedBooking.paymentAmount = newTotalPaid;
        this.selectedBooking.paymentNumber = this.selectedBooking.newPaymentNumber;
        
        // Reset payment form
        this.selectedBooking.newPaymentMethod = '';
        this.selectedBooking.newPaymentAmount = null;
        this.selectedBooking.newPaymentNumber = '';
        
        // Refresh bookings list
        const user = JSON.parse(localStorage.getItem('user')!);
        this.loadBookings(user.Id);
      },
      error: (error: any) => {
        console.error('Error updating payment:', error);
        alert('Error processing payment. Please try again.');
      }
    });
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

  
}