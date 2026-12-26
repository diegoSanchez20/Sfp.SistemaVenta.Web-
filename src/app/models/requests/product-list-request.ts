export interface ProductListRequest{
    // null = sin filtro (opción "Todos")
    brand_id:number | null
    subfamilie_id:number | null
    status:boolean | null
    per_page:number,
    page:number
    search:string
}
