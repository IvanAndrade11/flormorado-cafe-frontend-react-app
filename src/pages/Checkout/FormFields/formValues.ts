import { IFieldCondition, IFormCols, IFormFields } from "@/types/components";

export type FormValues = Record<string, string | boolean>;

const matches = (values: FormValues, { field, equals }: IFieldCondition) => {
  const value = values[field];
  return typeof value === "string" && [equals].flat().includes(value);
};

export const isVisible = (values: FormValues, col: IFormCols): boolean =>
  (!col.showWhen || matches(values, col.showWhen)) &&
  (!col.hideWhen || !matches(values, col.hideWhen));

/** Solo lo que el formulario muestra: un campo oculto no viaja con un valor viejo. */
export const visibleValues = (
  fields: IFormFields[],
  values: FormValues,
): FormValues => {
  const result: FormValues = {};
  for (const col of fields.flatMap((row) => row.cols)) {
    if (col.type === "note" || !isVisible(values, col)) continue;
    result[col.name] =
      values[col.name] ?? (col.type === "checkbox" ? false : "");
  }
  return result;
};
