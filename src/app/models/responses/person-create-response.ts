export interface PersonCreateResponse {
    data: PersonCreateDataResponse[];
    message: string;
}

export interface PersonCreateDataResponse {
    id: number;
}