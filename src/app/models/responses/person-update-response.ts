export interface PersonUpdateResponse {
    data: PersonUpdateDataResponse[];
    message: string;
}

export interface PersonUpdateDataResponse {
    id: number;
}