import { inject, Injectable } from "@angular/core";
import { environment } from "../../environments/environments";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Observable } from "rxjs";
import { SubfamilieComboResponse } from "../models/responses/combo-subfamilie-response";
import { SubfamilieComboGroupedResponse } from "../models/responses/combo-subfamilie-grouped-response";

@Injectable({
  providedIn: 'root'
})
export class SubfamilieService {

  private url = `${environment.baseUrl}/subfamilies`
  private readonly http = inject(HttpClient);  

  public comboSubfamilies(id: number):Observable<HttpResponse<SubfamilieComboResponse>>{
    return this.http.get<SubfamilieComboResponse>(`${this.url}/combo/${id}`,{ observe: 'response'});
  }

  public comboSubfamiliesGrouped():Observable<HttpResponse<SubfamilieComboGroupedResponse>>{
    return this.http.get<SubfamilieComboGroupedResponse>(`${this.url}/combo/grouped`,{ observe: 'response'});
  }

}
