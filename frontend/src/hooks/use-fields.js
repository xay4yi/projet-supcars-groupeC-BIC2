import { useState } from "react";

export function useFields(initialValues) {
  const [values, setValues] = useState(initialValues);
  const field = (name) => ({
    name,
    value: values[name],
    onChange: (event) => setValues((current) => ({ ...current, [name]: event.target.value })),
  });
  return [values, field, setValues];
}
