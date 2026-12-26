import { inject, Injectable } from "@angular/core";
import { environment } from "../../environments/environments";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Observable } from "rxjs";
import { BrandComboResponse } from "../models/responses/combo-brand-response";

@Injectable({
  providedIn: 'root'
})
export class BrandService {

  private url = `${environment.baseUrl}/brands`
  private readonly http = inject(HttpClient);  

  public comboBrands():Observable<HttpResponse<BrandComboResponse>>{
    return this.http.get<BrandComboResponse>(`${this.url}/combo`,{ observe: 'response'});
  }

}
