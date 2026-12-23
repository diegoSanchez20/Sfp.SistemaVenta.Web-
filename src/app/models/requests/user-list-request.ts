import { ListRequest } from "./list-request";

export interface UserListRequest extends ListRequest{
    tipo: 'cliente' | 'personal'
}
