import moment from "moment";

// NOTE: this lsq-unified-dashboard-root value is also referenced in
// the file postcss.config.js
// so chnaging this will break all the css
// so update the postcss.config.js as well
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

export const getIntervalForHistogram = (startDate: string, endDate: string) => {
  const IntervalTimeMapping = [
    { unit: "m", ms: 60 * 1000, allowedMultiples: [30, 15, 1] },
    { unit: "h", ms: 60 * 60 * 1000, allowedMultiples: [12, 6, 3, 1] },
    { unit: "d", ms: 24 * 60 * 60 * 1000, allowedMultiples: [3, 2, 1] },
    { unit: "w", ms: 7 * 24 * 60 * 60 * 1000, allowedMultiples: [2, 1] },
    { unit: "M", ms: 30 * 24 * 60 * 60 * 1000, allowedMultiples: [6, 3, 2, 1] },
    { unit: "y", ms: 365 * 24 * 60 * 60 * 1000 },
  ];

  const timeDifference =
    new Date(endDate).getTime() - new Date(startDate).getTime();

  for (const timeMapping of IntervalTimeMapping) {
    if (Array.isArray(timeMapping.allowedMultiples)) {
      let prevMultiple: number | null = null;
      for (const multiple of timeMapping.allowedMultiples) {
        const abcd = Math.round(timeDifference / (multiple * timeMapping.ms));
        if (8 >= abcd || 12 >= abcd) {
          prevMultiple = multiple;
        } else if (prevMultiple) break;
      }
      if (prevMultiple) return `${prevMultiple}${timeMapping.unit}`;
    } else {
      const multiple = Math.round(timeDifference / 8);
      return `${multiple}${timeMapping.unit}`;
    }
  }

  return "1y";
};
