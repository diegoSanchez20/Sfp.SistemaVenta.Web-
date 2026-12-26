import { DecimalPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ProductService } from '../../../../../services/product.service';
import { ActivatedRoute, Router } from '@angular/router';
import { SectionFormCrud } from '../../../../../shared/section-form-crud/section-form-crud';
import { GeneralInput } from '../../../../../shared/general-input/general-input';
import { GeneralTextarea } from '../../../../../shared/general-textarea/general-textarea';
import { GeneralSelect } from '../../../../../shared/general-select/general-select';
import { SelectOption } from '../../../../../models/responses/select-option';
import { VariantsGetItemReponse } from '../../../../../models/responses/product-get-response';
import { GeneralCurrency } from '../../../../../shared/general-currency/general-currency';
import { GeneralButton } from '../../../../../shared/general-button/general-button';
import { VariantValidators } from '../../../../../utils/variantValidators';
import { COIN_ID_SOLES, REGEX_COLOR_HEX, REGEX_ENTERO_POSITIVO } from '../../../../../constants/main_constants';
import { lastValueFrom } from 'rxjs';
import { BrandService } from '../../../../../services/brand.service';
import { ProductTypeService } from '../../../../../services/product-type.service';
import { SubfamilieService } from '../../../../../services/subfamilie.service';
import { TypeImpactService } from '../../../../../services/type-impact.service';
import { UnitService } from '../../../../../services/unit.service';
import { LineService } from '../../../../../services/line.service';
import { FamilieService } from '../../../../../services/familie.service';
import { ProductCreateRequest } from '../../../../../models/requests/product-create-request';
import Swal from 'sweetalert2';
import { ProductUpdateRequest } from '../../../../../models/requests/product-update-request';

@Component({
  selector: 'app-product-create-edit',
  imports: [
    DecimalPipe,
    SectionFormCrud,
    GeneralInput,
    GeneralTextarea,
    GeneralSelect,
    GeneralCurrency,
    GeneralButton
  ],
  templateUrl: './product-create-edit.html',
  styleUrl: './product-create-edit.scss',
})
export class ProductCreateEdit {

  private readonly fb = inject(FormBuilder);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly productService = inject(ProductService);
  private readonly brandService = inject(BrandService);
  private readonly lineService = inject(LineService);
  private readonly familieService = inject(FamilieService);
  private readonly subfamilieService = inject(SubfamilieService);
  private readonly productTypeService = inject(ProductTypeService);
  private readonly typeImpactService = inject(TypeImpactService);
  private readonly unitService = inject(UnitService);
  private readonly router = inject(Router);
  protected readonly brandsCombo = signal<SelectOption[]>([]);
  protected readonly linesCombo = signal<SelectOption[]>([]);
  protected readonly familiesCombo = signal<SelectOption[]>([]);
  protected readonly subfamiliesCombo = signal<SelectOption[]>([]);
  protected readonly productTypesCombo = signal<SelectOption[]>([]);
  protected readonly typeImpactsCombo = signal<SelectOption[]>([]);
  protected readonly unitsCombo = signal<SelectOption[]>([]);

  // Especificación libre: nombre y valor (ej. "Memoria RAM" - "8 GB")
  private readonly formSpec = () => this.fb.nonNullable.group({
    name: ['', [Validators.required, VariantValidators.noRepetido]],
    value: ['', Validators.required],
  });

  // Crea el formulario de una variante; cada variante agregada tiene el suyo
  private readonly formVariant = (unitId = '') => this.fb.nonNullable.group({
    id: [''], // vacío si la variante aún no está registrada
    sku: ['', [Validators.required, VariantValidators.noRepetido]],
    barcode: ['', VariantValidators.noRepetido],
    color: [''],
    color_hex: ['', Validators.pattern(REGEX_COLOR_HEX)],
    size: [''],
    unit_id: [unitId, Validators.required],
    base: ['1', [Validators.required, Validators.pattern(REGEX_ENTERO_POSITIVO)]],
    cost_price: [null as number | null, Validators.required],
    price: [null as number | null, [Validators.required, Validators.min(0.01)]],
    specs: this.fb.array<ReturnType<typeof this.formSpec>>([]),
  });

  protected readonly form = this.fb.nonNullable.group({
    id: [''],
    name: ['', Validators.required],
    brand_id: ['',Validators.required],
    line_id: ['', Validators.required],
    familie_id: ['', Validators.required],
    subfamilie_id: ['', Validators.required],
    product_type_id: ['', [ Validators.required]],
    type_impact_id: ['', [ Validators.required]],
    coin_id: [COIN_ID_SOLES, [ Validators.required]],
    unit_id: ['', [ Validators.required]],
    description: [''],
    variants: this.fb.array([this.formVariant()]),
  });

  // Variante desplegada (solo una a la vez); null si todas están cerradas
  protected readonly varianteAbierta = signal<FormGroup | null>(this.form.controls.variants.at(0));

  protected readonly maxSpecs = 20;

  protected readonly errorMessages = {
    name:"El nombre es obligatorio",
    brand_id:"La marca es obligatorio",
    line_id:"La línea es obligatorio",
    familie_id:"La familia es obligatorio",
    subfamilie_id:"La subfamilia es obligatorio",
    product_type_id:"El tipo de producto es obligatorio",
    type_impact_id:"El tipo de afectación es obligatorio",
    unit_id:"La unidad es obligatorio",
  }

  protected readonly errorMessagesVariant = {
    sku: { required: 'El SKU es obligatorio', repetido: 'Ya se usó en otra variante' },
    barcode: { repetido: 'Ya se usó en otra variante' },
    color_hex: { pattern: 'Use el formato #1A2B3C' },
    unit_id: { required: 'La presentación es obligatoria' },
    base: { required: 'La cantidad es obligatoria', pattern: 'Ingrese un número entero desde 1' },
    cost_price: { required: 'El precio de compra es obligatorio' },
    price: { required: 'El precio de venta es obligatorio', min: 'Debe ser mayor a 0' },
    name: { required: 'El nombre es obligatorio', repetido: 'Ya existe en esta variante' },
    value: { required: 'El valor es obligatorio' },
  }

  // Avisa a la pantalla cuando el formulario cambia, para refrescar las cabeceras de las variantes
  private readonly cambios = toSignal(this.form.events);

  constructor() {
    const variants = this.form.controls.variants;

    variants.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      VariantValidators.revisarRepetidos(variants, 'sku');
      VariantValidators.revisarRepetidos(variants, 'barcode');
      variants.controls.forEach((variant) => VariantValidators.revisarRepetidos(variant.controls.specs, 'name'));
    });
  }

  async ngOnInit(): Promise<void> {
    const id = this.activatedRoute.snapshot.paramMap.get('id');
    await Promise.all([
      void this.initData.setBrandsCombo(),
      void this.initData.setProductTypesCombo(),
      void this.initData.setTypeImpactsCombo(),
      void this.initData.setUnitsCombo(),
      void this.initData.setLinesCombo(),
      void this.initData.setLinesCombo(),
      ...(id ? [this.initData.setFormData(Number(id))] : []),
    ]);
    
  }

  // Mensajes de los campos de una variante
  protected errorVariant(variant: FormGroup, campo: keyof typeof this.errorMessagesVariant): string {
    return VariantValidators.msgError(variant.get(campo), this.errorMessagesVariant[campo]);
  }

  // Título de la cabecera: "Negro, 256 GB" o "Variante 1" si aún no tiene color ni talla
  protected tituloVariant(variant: FormGroup, index: number): string {
    this.cambios();
    const { color, size } = variant.getRawValue();
    return [color, size].map((valor: string) => valor.trim()).filter(Boolean).join(', ') || `Variante ${index + 1}`;
  }

  // Campos con el error ya visible, para avisar en la cabecera aunque la variante esté cerrada
  protected camposPorCorregir(control: AbstractControl): number {
    this.cambios();
    const hijos = (control as FormGroup).controls;
    if(!hijos) return control.invalid && control.touched ? 1 : 0;

    return Object.values(hijos).reduce((total, hijo) => total + this.camposPorCorregir(hijo), 0);
  }

  protected readonly initData = {
    setFormData: async(id:number) => {
      console.log(id)
      const response = await this.service.getId(id);
      if(response.status == 200 && response.body){
        
        let data = response.body.data;
        this.form.controls.id.addValidators(Validators.required);
        this.form.controls.id.updateValueAndValidity();
        this.form.patchValue({
          id: String(data.id),
          name: data.name,
          description: data.description,
          brand_id: String(data.brand_id),
          line_id: String(data.line_id),
          product_type_id: String(data.product_type_id),
          type_impact_id: String(data.type_impact_id),
          coin_id: String(data.coin_id),
          unit_id: String(data.unit_id),
        })

        this.initData.setVariants(data.variants);

        // Cada combo depende del anterior y limpia los siguientes: se cargan y se eligen en orden
        await this.initData.setFamiliesCombo();
        this.form.controls.familie_id.setValue(String(data.familie_id));
        await this.initData.setSubfamiliesCombo();
        this.form.controls.subfamilie_id.setValue(String(data.subfamilie_id));
      }
    },
    setVariants: (data: VariantsGetItemReponse[]) => {
      const variants = this.form.controls.variants;
      // Las deshabilitadas son las que se quitaron antes: no se muestran
      const activas = data.filter((item) => item.status);
      if(activas.length === 0) return;

      variants.clear();
      activas.forEach((item) => {
        const variant = this.formVariant();

        // De objeto a filas nombre/valor: { "Memoria RAM": "8 GB" }
        const specs = Object.entries(item.specs ?? {}).map(([name, value]) => ({ name, value: String(value) }));
        specs.forEach(() => variant.controls.specs.push(this.formSpec()));

        variant.patchValue({
          id: String(item.id),
          sku: item.sku,
          barcode: item.barcode ?? '',
          color: item.color ?? '',
          color_hex: item.color_hex ?? '',
          size: item.size ?? '',
          unit_id: String(item.unit_id),
          base: String(item.base),
          cost_price: item.cost_price,
          price: item.price,
          specs,
        });
        variants.push(variant);
      });

      this.varianteAbierta.set(variants.at(0));
    },
    setBrandsCombo: async () => {
      const response = await this.service.getComboBrand();

      if(response.status === 200 && response.body){
        this.brandsCombo.set(response.body.data);
      }
    },
    setSubfamiliesCombo: async () => {
      // Al cambiar de familia, la subfamilia elegida ya no corresponde
      this.form.controls.subfamilie_id.reset();
      this.subfamiliesCombo.set([]);

      const familieId = Number(this.form.controls.familie_id.value);
      if(!familieId) return;

      const response = await this.service.getComboSubfamilie(familieId);

      // Se ignora la respuesta si mientras tanto se eligió otra familia
      if(familieId !== Number(this.form.controls.familie_id.value)) return;

      if(response.status === 200 && response.body){
        this.subfamiliesCombo.set(response.body.data);
      }
    },
    setFamiliesCombo: async () => {
      // Al cambiar de línea, la familia y la subfamilia elegidas ya no corresponden
      this.form.controls.familie_id.reset();
      this.form.controls.subfamilie_id.reset();
      this.familiesCombo.set([]);
      this.subfamiliesCombo.set([]);

      const lineId = Number(this.form.controls.line_id.value);
      if(!lineId) return;

      const response = await this.service.getComboFamilie(lineId);

      // Se ignora la respuesta si mientras tanto se eligió otra línea
      if(lineId !== Number(this.form.controls.line_id.value)) return;

      if(response.status === 200 && response.body){
        this.familiesCombo.set(response.body.data);
      }
    },
    setLinesCombo: async () => {
      const response = await this.service.getComboLine();

      if(response.status === 200 && response.body){
        this.linesCombo.set(response.body.data);
      }
    },
    setProductTypesCombo: async () => {
      const response = await this.service.getComboProductType();

      if(response.status === 200 && response.body){
        this.productTypesCombo.set(response.body.data);
      }
    },
    setTypeImpactsCombo: async () => {
      const response = await this.service.getComboTypeImpact();

      if(response.status === 200 && response.body){
        this.typeImpactsCombo.set(response.body.data);
      }
    },
    setUnitsCombo: async () => {
      const response = await this.service.getComboUnit();

      if(response.status === 200 && response.body){
        this.unitsCombo.set(response.body.data);
      }
    },
  }

  protected readonly onClick = {
    guardar: async() => {
      if(this.form.invalid){
        this.form.markAllAsTouched();
        return;
      }

      const { 
        id,
        name,
        brand_id,
        subfamilie_id,
        product_type_id,
        type_impact_id,
        coin_id,
        unit_id,
        description,
        variants,
      } = this.form.getRawValue();

      if(id == ''){
        // registrar
        let params: ProductCreateRequest = {
          name,
          brand_id: Number(brand_id),
          subfamilie_id: Number(subfamilie_id),
          product_type_id: Number(product_type_id),
          type_impact_id: Number(type_impact_id),
          coin_id: Number(coin_id),
          unit_id: Number(unit_id),
          description,
          variants: variants.map((variant) => ({
            sku: variant.sku,
            barcode: variant.barcode || null,
            color: variant.color,
            color_hex: variant.color_hex,
            size: variant.size,
            unit_id: Number(variant.unit_id),
            base: Number(variant.base),
            cost_price: Number(variant.cost_price),
            price: Number(variant.price),
            // De filas nombre/valor a objeto: { "Memoria RAM": "8 GB" }
            specs: Object.fromEntries(variant.specs.map((spec) => [spec.name.trim(), spec.value])),
          }))
        }

        const response = await this.service.create(params);
        if(response.status == 201){
          Swal.fire({
            icon:'success',
            html: `El producto <strong>${ params.name }</strong> se creó correctamente`,
          })
          this.onClick.cancelar();
        }

      }else{
        // editar
        let params: ProductUpdateRequest = {
          id,
          name,
          brand_id: Number(brand_id),
          subfamilie_id: Number(subfamilie_id),
          product_type_id: Number(product_type_id),
          type_impact_id: Number(type_impact_id),
          coin_id: Number(coin_id),
          unit_id: Number(unit_id),
          description,
          variants: variants.map((variant) => ({
            id: Number(variant.id) || null,
            sku: variant.sku,
            barcode: variant.barcode || null,
            color: variant.color,
            color_hex: variant.color_hex,
            size: variant.size,
            unit_id: Number(variant.unit_id),
            base: Number(variant.base),
            cost_price: Number(variant.cost_price),
            price: Number(variant.price),
            // De filas nombre/valor a objeto: { "Memoria RAM": "8 GB" }
            specs: Object.fromEntries(variant.specs.map((spec) => [spec.name.trim(), spec.value])),
          }))
        }

        const response = await this.service.update(params);
        if(response.status == 200){
          Swal.fire({
            icon:'success',
            html: `El producto <strong>${ params.name }</strong> se editó correctamente`,
          })
          this.onClick.cancelar();
        }
      }
    },
    cancelar: () => {
      this.router.navigate(['/private/product']);
    },
    addVariant: () => {
      // La nueva variante empieza con la unidad del producto
      const variant = this.formVariant(this.form.controls.unit_id.value);
      this.form.controls.variants.push(variant);
      this.varianteAbierta.set(variant);
    },
    duplicateVariant: (index: number) => {
      const variants = this.form.controls.variants;
      const original = variants.at(index).getRawValue();
      const variant = this.formVariant();

      // Filas propias, para que editar las especificaciones de la copia no cambie las de la original
      original.specs.forEach(() => variant.controls.specs.push(this.formSpec()));

      // El id, el SKU y el código de barras son únicos: la copia empieza sin ellos
      variant.patchValue({ ...original, id: '', sku: '', barcode: '' });

      variants.insert(index + 1, variant);
      this.varianteAbierta.set(variant);
    },
    removeVariant: (index: number) => {
      const variants = this.form.controls.variants;
      if(variants.length === 1) return;

      if(this.varianteAbierta() === variants.at(index)) this.varianteAbierta.set(null);
      variants.removeAt(index);
    },
    toggleVariant: (variant: FormGroup) => {
      this.varianteAbierta.update((abierta) => abierta === variant ? null : variant);
    },
    addSpec: (index: number) => {
      const specs = this.form.controls.variants.at(index).controls.specs;
      if(specs.length < this.maxSpecs) specs.push(this.formSpec());
    },
    removeSpec: (index: number, specIndex: number) => {
      this.form.controls.variants.at(index).controls.specs.removeAt(specIndex);
    },
    elegirColor: (index: number, event: Event) => {
      const control = this.form.controls.variants.at(index).controls.color_hex;
      control.setValue((event.target as HTMLInputElement).value.toUpperCase());
    }
  }

  private readonly service = {
    create: (params: ProductCreateRequest) => lastValueFrom(this.productService.create(params)),
    update: (params: ProductUpdateRequest) => lastValueFrom(this.productService.update(params)),
    getId: (id: number) => lastValueFrom(this.productService.getId(id)),
    getComboBrand: () => lastValueFrom(this.brandService.comboBrands()),
    getComboProductType: () => lastValueFrom(this.productTypeService.comboProductTypes()),
    getComboSubfamilie: (id:number) => lastValueFrom(this.subfamilieService.comboSubfamilies(id)),
    getComboFamilie: (id:number) => lastValueFrom(this.familieService.comboFamilies(id)),
    getComboLine: () => lastValueFrom(this.lineService.comboLines()),
    getComboTypeImpact: () => lastValueFrom(this.typeImpactService.comboTypeImpacts()),
    getComboUnit: () => lastValueFrom(this.unitService.comboUnits()),
  };
}
