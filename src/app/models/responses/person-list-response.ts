export interface PersonListResponse {
    data:    PersonListItemReponse[];
    meta:    MetaPersonListResponse;
    message: string;
}

export interface PersonListItemReponse {
    id:                 number;
    name:               string;
    lastname:           string;
    email:              string;
    abbreviation:       string;
    document_number:    string;
    document_type_id:   number;
    phone:              string;
    status:             boolean;
    created_at:         Date;
    updated_at:         Date;
}

export interface MetaPersonListResponse {
    total:        number;
    per_page:     number;
    current_page: number;
    last_page:    number;
}
