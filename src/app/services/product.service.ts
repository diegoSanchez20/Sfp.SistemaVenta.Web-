import { inject, Injectable } from "@angular/core";
import { environment } from "../../environments/environments";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Observable } from "rxjs";
import { ProductCreateRequest } from "../models/requests/product-create-request";
import { ProductCreateResponse } from "../models/responses/product-create-response";
import { ProductListResponse } from "../models/responses/product-list-response";
import { ProductGetResponse } from "../models/responses/product-get-response";
import { ProductListRequest } from "../models/requests/product-list-request";
import { ProductUpdateRequest } from "../models/requests/product-update-request";
import { ProductUpdateResponse } from "../models/responses/product-update-response";

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private url = `${environment.baseUrl}/products`
  private readonly http = inject(HttpClient);  

  public getAll(params: ProductListRequest):Observable<HttpResponse<ProductListResponse>>{
    return this.http.post<ProductListResponse>(`${this.url}/list`, params , { observe: 'response'});
  }

  public getId(id:number):Observable<HttpResponse<ProductGetResponse>>{
    return this.http.get<ProductGetResponse>(`${this.url}/${id}`,{ observe: 'response'});
  }

  public create(params: ProductCreateRequest):Observable<HttpResponse<ProductCreateResponse>>{
    return this.http.post<ProductCreateResponse>(`${this.url}`, params ,{ observe: 'response'});
  }

  public update(params: ProductUpdateRequest):Observable<HttpResponse<ProductUpdateResponse>>{
    return this.http.put<ProductUpdateResponse>(`${this.url}/${params.id}`, params ,{ observe: 'response'});
  }

//   public updateStatus(params:ClientUpdateStatusRequest):Observable<HttpResponse<ClientUpdateStatusResponse>>{
//     return this.http.put<ClientUpdateStatusResponse>(`${this.url}/${params.id}/status`, params ,{ observe: 'response'});
//   }
}
