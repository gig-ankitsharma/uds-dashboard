// NOTE: this lsq-unified-dashboard-root value is also referenced in
// the file postcss.config.js
// so chnaging this will break all the css
// so update the postcss.config.js as well
export const LSQ_DASHBOARD_ROOT_ELEM_ID = "lsq-unified-dashboard-root";
const IntervalTimeMapping = {
  m: { ms: 60 * 1000, allowedMultiples: [30, 15, 1] },
  h: { ms: 60 * 60 * 1000, allowedMultiples: [12, 6, 3, 1] },
  d: { ms: 24 * 60 * 60 * 1000, allowedMultiples: [10, 5, 3, 2, 1] },
  M: { ms: 30 * 24 * 60 * 60 * 1000, allowedMultiples: [6, 3, 2, 1] },
  y: { ms: 365 * 24 * 60 * 60 * 1000 },
};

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
  // TODO: verify if this works for all timestamps
  const timeDifference =
    new Date(endDate).getTime() - new Date(startDate).getTime();

  let prevMultiple: number | null = null;
  for (const timeUnit in IntervalTimeMapping) {
    const timeMapping = IntervalTimeMapping[timeUnit];
    if (Array.isArray(timeMapping.allowedMultiples)) {
      for (const multiple of timeMapping.allowedMultiples) {
        const intervalInDataPoints = Math.round(
          timeDifference / (multiple * timeMapping.ms),
        );
        // Make sure that if we can divide it into 8 to 12 data points
        if (8 >= intervalInDataPoints || 12 >= intervalInDataPoints) {
          prevMultiple = multiple;
        } else if (prevMultiple) break;
      }
      if (prevMultiple) return `${prevMultiple}${timeUnit}`;
    } else {
      const multiple = Math.round(timeDifference / 8);
      return `${multiple}${timeUnit}`;
    }
  }

  return "1y";
};
