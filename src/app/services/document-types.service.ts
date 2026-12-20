import { inject, Injectable } from "@angular/core";
import { environment } from "../../environments/environments";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Observable } from "rxjs";
import { DocumentTypeComboResponse } from "../models/responses/combo-document-type-response";

@Injectable({
  providedIn: 'root'
})
export class DocumentTypesService {

  private url = `${environment.baseUrl}/document-types`
  private readonly http = inject(HttpClient);  

  public comboDocumentTypes():Observable<HttpResponse<DocumentTypeComboResponse>>{
    return this.http.get<DocumentTypeComboResponse>(`${this.url}/combo`,{ observe: 'response'});
  }

}
