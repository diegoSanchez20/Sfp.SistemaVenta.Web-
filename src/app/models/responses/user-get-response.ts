export interface UserGetResponse {
    data:    UserGetItemResponse;
    message: string;
}

export interface UserGetItemResponse {
    id:                 number;
    user:               string;
    role_id:            number;
    client_id:          number;
    person_id:          number;
    full_name:          string;
    document_type_id:   number;
    status:             boolean;
}
