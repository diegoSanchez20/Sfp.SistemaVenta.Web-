export interface ProductGetResponse {
    data:    ProductGetItemResponse;
    message: string;
}

export interface ProductGetItemResponse {
    id:              number;
    name:            string;
    description:     string;
    slug:            string;
    brand_id:        number;
    line_id:         number;
    familie_id:      number;
    subfamilie_id:   number;
    product_type_id: number;
    type_impact_id:  number;
    coin_id:         number;
    unit_id:         number;
    is_published:    boolean;
    status:          boolean;
    created_at:      string;
    updated_at:      string;
    variants:        VariantsGetItemReponse[];
}

export interface VariantsGetItemReponse {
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
