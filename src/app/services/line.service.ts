import { inject, Injectable } from "@angular/core";
import { environment } from "../../environments/environments";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Observable } from "rxjs";
import { LineComboResponse } from "../models/responses/combo-line-response";

@Injectable({
  providedIn: 'root'
})
export class LineService {

  private url = `${environment.baseUrl}/lines`
  private readonly http = inject(HttpClient);  

  public comboLines():Observable<HttpResponse<LineComboResponse>>{
    return this.http.get<LineComboResponse>(`${this.url}/combo`,{ observe: 'response'});
  }

}
