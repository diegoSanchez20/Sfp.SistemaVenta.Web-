export interface UserCreateResponse {
    data: UserCreateDataResponse[];
    message: string;
}

export interface UserCreateDataResponse {
    id: number;
}