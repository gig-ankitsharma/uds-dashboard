export const LSQ_DASHBOARD_ROOT_ELEM_ID = "lsq-unified-dashboard-root";

export const arrayToObject = <T extends Record<K, any>, K extends keyof any>(
  array: T[] = [],
  getKey: (item: T) => K,
) =>
  array.reduce(
    (obj, cur) => {
      const key = getKey(cur);
      return { ...obj, [key]: cur };
    },
    {} as Record<K, T>,
  );

export const addAlphaToHex = (hex: string, alphaPercentage: number) => {
  hex = hex.replace("#", "");

  if (hex.length === 3) {
    hex = hex
      .split("")
      .map((c) => c + c)
      .join("");
  }

  const alpha = Math.round((alphaPercentage / 100) * 255);
  // convert to a 2 digit hex code
  const alphaHex = alpha.toString(16).padStart(2, "0");

  return `#${hex}${alphaHex}`;
};
