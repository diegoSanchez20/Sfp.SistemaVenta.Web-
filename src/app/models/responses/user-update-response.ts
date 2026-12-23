export interface UserUpdateResponse {
    data: UserUpdateDataResponse[];
    message: string;
}

export interface UserUpdateDataResponse {
    id: number;
}