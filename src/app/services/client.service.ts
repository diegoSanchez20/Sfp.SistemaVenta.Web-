import { inject, Injectable } from "@angular/core";
import { environment } from "../../environments/environments";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { ListRequest } from "../models/requests/list-request";
import { Observable } from "rxjs";
import { ClientListResponse } from "../models/responses/client-list-response";
import { ClientGetResponse } from "../models/responses/client-get-response";
import { ClientCreateRequest } from "../models/requests/client-create-request";
import { ClientCreateResponse } from "../models/responses/client-create-response";
import { ClientUpdateRequest } from "../models/requests/client-update-request";
import { ClientUpdateResponse } from "../models/responses/client-update-response";
import { ClientUpdateStatusRequest } from "../models/requests/client-update-status-request";
import { ClientUpdateStatusResponse } from "../models/responses/client-update-status-response";
import { ClientWithoutUserListResponse } from "../models/responses/client-without-user-response";

@Injectable({
  providedIn: 'root'
})
export class ClientService {

  private url = `${environment.baseUrl}/clients`
  private readonly http = inject(HttpClient);  

  public getAll(params: ListRequest):Observable<HttpResponse<ClientListResponse>>{
    return this.http.post<ClientListResponse>(`${this.url}/list`, params , { observe: 'response'});
  }

  public getId(id:number):Observable<HttpResponse<ClientGetResponse>>{
    return this.http.get<ClientGetResponse>(`${this.url}/${id}`,{ observe: 'response'});
  }

  public create(params: ClientCreateRequest):Observable<HttpResponse<ClientCreateResponse>>{
    return this.http.post<ClientCreateResponse>(`${this.url}`, params ,{ observe: 'response'});
  }

  public update(params: ClientUpdateRequest):Observable<HttpResponse<ClientUpdateResponse>>{
    return this.http.put<ClientUpdateResponse>(`${this.url}/${params.id}`, params ,{ observe: 'response'});
  }

  public updateStatus(params:ClientUpdateStatusRequest):Observable<HttpResponse<ClientUpdateStatusResponse>>{
    return this.http.put<ClientUpdateStatusResponse>(`${this.url}/${params.id}/status`, params ,{ observe: 'response'});
  }

  public getAllClientWithoutUser(params: ListRequest):Observable<HttpResponse<ClientWithoutUserListResponse>>{
    return this.http.post<ClientWithoutUserListResponse>(`${this.url}/without-user`, params , { observe: 'response'});
  }
}
