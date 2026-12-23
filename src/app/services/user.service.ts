import { inject, Injectable } from "@angular/core";
import { environment } from "../../environments/environments";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Observable } from "rxjs";
import { UserListResponse } from "../models/responses/user-list-response";
import { UserCreateRequest } from "../models/requests/user-create-request";
import { UserCreateResponse } from "../models/responses/user-create-response";
import { UserUpdateRequest } from "../models/requests/user-update-request";
import { UserUpdateResponse } from "../models/responses/user-update-response";
import { UserGetResponse } from "../models/responses/user-get-response";
import { UserUpdateStatusRequest } from "../models/requests/user-update-status-request";
import { UserUpdateStatusResponse } from "../models/responses/user-update-status-response";
import { UserListRequest } from "../models/requests/user-list-request";

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private url = `${environment.baseUrl}/users`
  private readonly http = inject(HttpClient);  

  public getAll(params: UserListRequest):Observable<HttpResponse<UserListResponse>>{
    return this.http.post<UserListResponse>(`${this.url}/list`, params , { observe: 'response'});
  }

  public getId(id:number):Observable<HttpResponse<UserGetResponse>>{
    return this.http.get<UserGetResponse>(`${this.url}/${id}`,{ observe: 'response'});
  }

  public create(params: UserCreateRequest):Observable<HttpResponse<UserCreateResponse>>{
    return this.http.post<UserCreateResponse>(`${this.url}`, params ,{ observe: 'response'});
  }

  public update(params: UserUpdateRequest):Observable<HttpResponse<UserUpdateResponse>>{
    return this.http.put<UserUpdateResponse>(`${this.url}/${params.id}`, params ,{ observe: 'response'});
  }

  public updateStatus(params:UserUpdateStatusRequest):Observable<HttpResponse<UserUpdateStatusResponse>>{
    return this.http.put<UserUpdateStatusResponse>(`${this.url}/${params.id}/status`, params ,{ observe: 'response'});
  }

}