export interface PersonWithoutUserListResponse {
    data:    PersonWithoutUserListItemReponse[];
    meta:    MetaPersonWithoutUserListResponse;
    message: string;
}

export interface PersonWithoutUserListItemReponse {
    id:                 number;
    name:               string;
    lastname:           string;
    email:              string;
    abbreviation:       string;
    document_number:    string;
    phone:              string;
    status:             boolean;
    created_at:         Date;
    updated_at:         Date;
}

export interface MetaPersonWithoutUserListResponse {
    total:        number;
    per_page:     number;
    current_page: number;
    last_page:    number;
}
