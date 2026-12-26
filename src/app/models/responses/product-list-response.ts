export interface ProductListResponse {
    data:    ProductListItemReponse[];
    meta:    MetaProductListResponse;
    message: string;
}

export interface ProductListItemReponse {
    id:              number;
    name:            string;
    slug:            string;
    brand_id:        number;
    brand_name:      string;
    subfamilie_id:   number;
    subfamilie_name: string;
    product_type_id: number;
    type_impact_id:  number;
    coin_id:         number;
    unit_id:         number;
    is_published:    boolean;
    status:          boolean;
    created_at:      string;
    updated_at:      string;
    variants:        VariantsListItemReponse[];
}

export interface VariantsListItemReponse {
    id:         number;
    sku:        string;
    barcode:    string | null;
    color:      string | null;
    color_hex:  string | null;
    size:       string | null;
    specs:      SpecsListItemResponse | null;
    unit_id:    number;
    base:       number;
    cost_price: number;
    price:      number;
    status:     boolean;
}

export type SpecsListItemResponse = Record<string, string>;

export interface MetaProductListResponse {
    total:        number;
    per_page:     number;
    current_page: number;
    last_page:    number;
}
