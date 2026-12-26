import { SelectOption } from "./select-option";

export interface SelectGroup {
  id: number | string;
  name: string;
  options: SelectOption[];
}
