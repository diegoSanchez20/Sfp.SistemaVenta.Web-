import { inject, Injectable } from "@angular/core";
import { environment } from "../../environments/environments";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Observable } from "rxjs";
import { FamilieComboResponse } from "../models/responses/combo-familie-response";

@Injectable({
  providedIn: 'root'
})
export class FamilieService {

  private url = `${environment.baseUrl}/families`
  private readonly http = inject(HttpClient);  

  public comboFamilies(id: number):Observable<HttpResponse<FamilieComboResponse>>{
    return this.http.get<FamilieComboResponse>(`${this.url}/combo/${id}`,{ observe: 'response'});
  }

}
