import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class Backendservice {

  apisBaseUrl:string='https://localhost:7265/api/';


  constructor(private http:HttpClient){}
  
  GetApis(subUrl:string){
    return this.http.get(this.apisBaseUrl + subUrl);
  }
  postData(subUrl:string,data:any){
    return this.http.post(this.apisBaseUrl + subUrl,data);
  }
  putData(subUrl: string, data: any,id:any) {
  return this.http.put(this.apisBaseUrl + subUrl+'/'+id, data);
}
  deleteData(subUrl: string, id:any) {
  return this.http.delete(this.apisBaseUrl + subUrl+'/'+id);
  }

  

  
}
