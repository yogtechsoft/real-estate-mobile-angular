import { Injectable, inject } from '@angular/core'; import { HttpClient, HttpParams } from '@angular/common/http'; import { map, Observable } from 'rxjs'; import { Property, PropertyPage } from '../models/property'; import { API_BASE_URL } from './api';
@Injectable({providedIn:'root'}) export class PropertyService { private http=inject(HttpClient); private base=`${API_BASE_URL}/properties`;
 list(filters:Record<string,string|number>={}):Observable<PropertyPage>{let params=new HttpParams(); Object.entries(filters).forEach(([k,v])=>{if(String(v).trim())params=params.set(k,String(v));}); return this.http.get<PropertyPage>(this.base,{params});}
 featured():Observable<Property[]>{return this.list({page:0,size:12}).pipe(map(page=>page.content.filter(property=>property.featured)));} detail(id:number):Observable<Property>{return this.http.get<Property>(`${this.base}/${id}`);}
}
