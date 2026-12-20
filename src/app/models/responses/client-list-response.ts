export interface ClientListResponse {
    data:    ClientListItemReponse[];
    meta:    MetaClientListResponse;
    message: string;
}

export interface ClientListItemReponse {
    id:                 number;
    name:               string;
    lastname:           string;
    email:              string;
    abbreviation:       string;
    document_number:    string;
    document_type_id:   number;
    company_name:       string;
    phone:              string;
    status:             boolean;
    created_at:         Date;
    updated_at:         Date;
}

export interface MetaClientListResponse {
    total:        number;
    per_page:     number;
    current_page: number;
    last_page:    number;
}
