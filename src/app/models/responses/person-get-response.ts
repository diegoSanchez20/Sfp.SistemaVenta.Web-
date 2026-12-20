export interface PersonGetResponse {
    data:    PersonGetItemResponse;
    message: string;
}

export interface PersonGetItemResponse {
    id:                 number;
    name:               string;
    lastname:           string;
    document_type_id:   number;
    document_number:    string;
    email:              string;
    phone:              string;
    status:             boolean;
}
