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
  const start = moment(startDate);
  const end = moment(endDate);

  // Check if in days
  const diffInDays = start.diff(end, "days");
  if (diffInDays > 1) {
    if (diffInDays > 12) return "2d";
    return "1d";
  }

  const diffInHours = start.diff(end, "hours");
  if (diffInHours > 1) {
    if (diffInHours > 12) return "2h";
    return "1h";
  }

  const diffInMin = start.diff(end, "minutes");
  if (diffInMin > 1) {
    if (diffInMin > 10) return "10min";
    return "1min";
  }

  return "1d";
};
