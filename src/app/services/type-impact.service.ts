import { inject, Injectable } from "@angular/core";
import { environment } from "../../environments/environments";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Observable } from "rxjs";
import { SubfamilieComboResponse } from "../models/responses/combo-subfamilie-response";
import { TypeImpactComboResponse } from "../models/responses/combo-type-impact-response";

@Injectable({
  providedIn: 'root'
})
export class TypeImpactService {

  private url = `${environment.baseUrl}/type-impacts`
  private readonly http = inject(HttpClient);  

  public comboTypeImpacts():Observable<HttpResponse<TypeImpactComboResponse>>{
    return this.http.get<TypeImpactComboResponse>(`${this.url}/combo`,{ observe: 'response'});
  }

}
