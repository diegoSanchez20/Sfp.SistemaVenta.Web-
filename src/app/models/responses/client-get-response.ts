export interface ClientGetResponse {
    data:    ClientGetItemResponse;
    message: string;
}

export interface ClientGetItemResponse {
    id:                 number;
    name:               string;
    lastname:           string;
    document_type_id:   number;
    document_number:    string;
    email:              string;
    phone:              string;
    status:             boolean;
}
