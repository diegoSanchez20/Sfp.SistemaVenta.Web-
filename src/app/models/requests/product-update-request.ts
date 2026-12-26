export interface ProductUpdateRequest{
    id:                 string,
    name:               string,
    brand_id:           number,
    subfamilie_id:      number,
    product_type_id:    number,
    type_impact_id:     number,
    coin_id:            number,
    unit_id:            number,
    description:        string,
    variants:           VariantUpdateRequest[]
}

export interface VariantUpdateRequest{
    id:         number | null, // null = variante nueva
    sku:        string,
    barcode:    string | null,
    color:      string,
    color_hex:  string,
    size:       string,
    unit_id:    number,
    base:       number,
    cost_price: number,
    price:      number,
    specs:      SpecsUpdateRequest
}


// Especificaciones libres: nombre y valor (ej. "Memoria RAM": "8 GB")
export type SpecsUpdateRequest = Record<string, string>;
