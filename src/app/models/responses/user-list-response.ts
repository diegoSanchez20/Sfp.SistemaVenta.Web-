export interface UserListResponse {
    data:    UserListItemReponse[];
    meta:    MetaUserListResponse;
    message: string;
}

export interface UserListItemReponse {
    id:          number;
    user:        string;
    role_id:     number;
    role_name:   string;
    client_id:   number;
    client_name: string;
    person_id:   number;
    person_name: string;
    status:      boolean;
}

export interface MetaUserListResponse {
    total:        number;
    per_page:     number;
    current_page: number;
    last_page:    number;
}
