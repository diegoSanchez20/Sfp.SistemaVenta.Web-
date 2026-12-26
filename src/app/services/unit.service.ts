import { inject, Injectable } from "@angular/core";
import { environment } from "../../environments/environments";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Observable } from "rxjs";
import { UnitComboResponse } from "../models/responses/combo-unit-response";

@Injectable({
  providedIn: 'root'
})
export class UnitService {

  private url = `${environment.baseUrl}/units`
  private readonly http = inject(HttpClient);  

  public comboUnits():Observable<HttpResponse<UnitComboResponse>>{
    return this.http.get<UnitComboResponse>(`${this.url}/combo`,{ observe: 'response'});
  }

}
