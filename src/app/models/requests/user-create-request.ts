export interface UserCreateRequest{
    user:       string,
    password:   string,
    role_id:    number,
    client_id:  number | null,
    person_id:  number | null,
}
