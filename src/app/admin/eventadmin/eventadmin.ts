import { CommonModule, DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { Backendservice } from '../../services/backendservice';

export interface EventModel {
  eventId?: number;
  eventName: string;
  description: string;
  location: string;
  eventDate: string;
  ticketPrice: number;
}

@Component({
  selector: 'app-eventadmin',
  standalone: true,
  templateUrl: './eventadmin.html',
  styleUrls: ['./eventadmin.css'],
  imports: [CommonModule, FormsModule, HttpClientModule],
  providers:[DatePipe]
})
export class EventAdmin implements OnInit {
selectedFile: File | null = null;
  events: any[] = [];
  loading = false;
  isEditMode = false;

  eventForm: EventModel = {
    eventName: '',
    description:'',
    location: '',
    eventDate: '',
    ticketPrice: 0,
    eventId:0
  };


  constructor(private bacService: Backendservice,private datePipe:DatePipe,private cdr:ChangeDetectorRef) {}

  ngOnInit(): void {
    this.GetAllEvents();
  }

  GetAllEvents(): void {
    this.loading = true;
    this.bacService.GetApis('Administrator/events').subscribe({
      next: (res: any) => {
        this.events = res;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => (this.loading = false),
    });
  }
onFileSelected(event: any) {
  this.selectedFile = event.target.files[0];
}
   // CREATE EVENT     
  CreateEvent(): void { 
    this.loading = true;
    if(this.eventForm.eventId! > 0){

      var formData =new FormData();
      formData.append('EventId',this.eventForm.eventId?.toString()??'');
      formData.append('EventName',this.eventForm.eventName);
      formData.append('Description',this.eventForm.description);
      formData.append('EventDate',this.eventForm.eventDate);
      formData.append('Location',this.eventForm.location);
      formData.append('TicketPrice',this.eventForm.ticketPrice.toString());
      formData.append('Photo',this.selectedFile??'');
      formData.append('PhotoPath',this.selectedFile??'');

  this.bacService
    .putData('Events/UpdateEvent',formData,this.eventForm.eventId)
    .subscribe({ next: () => { 
      this.resetForm(); 
      this.GetAllEvents(); 
   
      this.loading = false; 
    }, error: () => {this.loading = false
      this.GetAllEvents();
    }, 
  }); 
    } else{
      var formData =new FormData();
      formData.append('EventId',this.eventForm.eventId?.toString()??'');
      formData.append('EventName',this.eventForm.eventName);
      formData.append('Description',this.eventForm.description);
      formData.append('EventDate',this.eventForm.eventDate);
      formData.append('Location',this.eventForm.location);
      formData.append('TicketPrice',this.eventForm.ticketPrice.toString());
      formData.append('Photo',this.selectedFile??'');
      formData.append('PhotoPath',this.selectedFile??'');
  this.bacService
    .postData('Events/CreateEvent', formData)
    .subscribe({ next: () => { 
      this.resetForm(); 
      this.GetAllEvents(); 
      this.loading = false; 
    }, error: () => (this.loading = false), 
  }); 
    }
  
}

  deleteEvent(id: number | undefined) {
  if (!confirm('Are you sure you want to delete this event?')) {
    return;
  }

  this.bacService.deleteData('Events/DeleteEvent',id).subscribe({
    next: () => {
      alert('Event deleted successfully');
      this.GetAllEvents(); // refresh list
    },
    error: (err) => {
      console.error(err);
      alert('Failed to delete event');
    }
  });
}
EditEvent(data:any){
  debugger;
this.eventForm.eventName = data.eventName;
this.eventForm.location = data.location;
this.eventForm.description = data.description;
this.eventForm.eventDate =this.datePipe.transform(data.eventDate,'yyyy-MM-dd')!;
this.eventForm.ticketPrice = data.ticketPrice;
this.eventForm.eventId= data.eventId;
}

   // RESET FORM
  resetForm(): void {
    this.eventForm = {
      eventName: '',
      description: '',
      location: '',
      eventDate: '',
      ticketPrice: 0,
    };
    this.isEditMode = false;
  }


 

}
