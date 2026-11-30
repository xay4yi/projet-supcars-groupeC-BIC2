export function catalogNames(makeName, modelName) {
  const make = makeName.trim().slice(0, 60);
  const rawModel = modelName.trim();
  const prefix = `${makeName.trim()} `;
  const model = (rawModel.toLocaleLowerCase().startsWith(prefix.toLocaleLowerCase())
    ? rawModel.slice(prefix.length).trim()
    : rawModel).slice(0, 60);
  return { make, model, name: `${make} ${model}`.trim().slice(0, 100) };
}

export function catalogPower(variant) {
  if (variant.powerKw != null) return `${Math.round(variant.powerKw * 1.359621617)} CH`;
  if (variant.powerBhp != null) return `${Math.round(variant.powerBhp * 1.013869665)} CH`;
  return null;
}
