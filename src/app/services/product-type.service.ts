import { inject, Injectable } from "@angular/core";
import { environment } from "../../environments/environments";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Observable } from "rxjs";
import { ProductTypeComboResponse } from "../models/responses/combo-product-type-response";

@Injectable({
  providedIn: 'root'
})
export class ProductTypeService {

  private url = `${environment.baseUrl}/product-types`
  private readonly http = inject(HttpClient);  

  public comboProductTypes():Observable<HttpResponse<ProductTypeComboResponse>>{
    return this.http.get<ProductTypeComboResponse>(`${this.url}/combo`,{ observe: 'response'});
  }

}
