export interface ClientWithoutUserListResponse {
    data:    ClientWithoutUserListItemReponse[];
    meta:    MetaClientWithoutUserListResponse;
    message: string;
}

export interface ClientWithoutUserListItemReponse {
    id:                 number;
    name:               string;
    lastname:           string;
    email:              string;
    company_name:       string;
    abbreviation:       string;
    document_number:    string;
    document_type_id:   number;
    phone:              string;
    status:             boolean;
    created_at:         Date;
    updated_at:         Date;
}

export interface MetaClientWithoutUserListResponse {
    total:        number;
    per_page:     number;
    current_page: number;
    last_page:    number;
}
