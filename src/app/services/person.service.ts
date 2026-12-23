import { inject, Injectable } from "@angular/core";
import { environment } from "../../environments/environments";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { ListRequest } from "../models/requests/list-request";
import { Observable } from "rxjs";
import { PersonListResponse } from "../models/responses/person-list-response";
import { PersonGetResponse } from "../models/responses/person-get-response";
import { PersonCreateRequest } from "../models/requests/person-create-request";
import { PersonCreateResponse } from "../models/responses/person-create-response";
import { PersonUpdateRequest } from "../models/requests/person-update-request";
import { PersonUpdateResponse } from "../models/responses/person-update-response";
import { PersonUpdateStatusRequest } from "../models/requests/person-update-status-request";
import { PersonUpdateStatusResponse } from "../models/responses/person-update-status-response";
import { PersonWithoutUserListResponse } from "../models/responses/person-without-user-response";

@Injectable({
  providedIn: 'root'
})
export class PersonService {

  private url = `${environment.baseUrl}/persons`
  private readonly http = inject(HttpClient);  

  public getAll(params: ListRequest):Observable<HttpResponse<PersonListResponse>>{
    return this.http.post<PersonListResponse>(`${this.url}/list`, params , { observe: 'response'});
  }

  public getId(id:number):Observable<HttpResponse<PersonGetResponse>>{
    return this.http.get<PersonGetResponse>(`${this.url}/${id}`,{ observe: 'response'});
  }

  public create(params: PersonCreateRequest):Observable<HttpResponse<PersonCreateResponse>>{
    return this.http.post<PersonCreateResponse>(`${this.url}`, params ,{ observe: 'response'});
  }

  public update(params: PersonUpdateRequest):Observable<HttpResponse<PersonUpdateResponse>>{
    return this.http.put<PersonUpdateResponse>(`${this.url}/${params.id}`, params ,{ observe: 'response'});
  }

  public updateStatus(params:PersonUpdateStatusRequest):Observable<HttpResponse<PersonUpdateStatusResponse>>{
    return this.http.put<PersonUpdateStatusResponse>(`${this.url}/${params.id}/status`, params ,{ observe: 'response'});
  }

  public getAllPersonWithoutUser(params: ListRequest):Observable<HttpResponse<PersonWithoutUserListResponse>>{
    return this.http.post<PersonWithoutUserListResponse>(`${this.url}/without-user`, params , { observe: 'response'});
  }
}