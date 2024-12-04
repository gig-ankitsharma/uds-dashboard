import moment from "moment";
import { CHART_DATA_VALUE_TYPE } from "./charts";

// NOTE: this lsq-unified-dashboard-root value is also referenced in
// the file postcss.config.js
// so chnaging this will break all the css
// so update the postcss.config.js as well
export const LSQ_DASHBOARD_ROOT_ELEM_ID = "lsq-unified-dashboard-root";

const intervalTimeMapping = {
  m: { ms: 60 * 1000, allowedMultiples: [45, 30, 15, 1] },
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
  const timeDifference =
    new Date(endDate).getTime() - new Date(startDate).getTime();

  let prevMultiple: number | null = null;
  // check each time unit wrt the multiple to see if it fits the criteria of 8 to 12 data points
  // ex: below code will check if `45 * 1min`, `30 * 1min`, etc..
  // this keeps checking each multiple until we get atleast 1 multiple which fits the criteria
  for (const timeUnit in intervalTimeMapping) {
    // @ts-ignore
    const timeMapping = intervalTimeMapping[timeUnit];
    if (Array.isArray(timeMapping.allowedMultiples)) {
      for (const multiple of timeMapping.allowedMultiples) {
        const intervalInDataPoints = Math.round(
          timeDifference / (multiple * timeMapping.ms),
        );
        // Make sure that if we can divide it into 8 to 12 data points
        if (8 <= intervalInDataPoints && 12 >= intervalInDataPoints) {
          prevMultiple = multiple;
        } else if (prevMultiple) break;
      }
      if (prevMultiple) return `${prevMultiple}${timeUnit}`;
    } else if (timeMapping.ms > 0) {
      const multiple = Math.max(
        1,
        Math.round(timeDifference / (8 * timeMapping.ms)),
      );
      if (multiple * timeMapping.ms <= timeDifference) {
        return `${multiple}${timeUnit}`;
      }
    }
  }

  // fallback to 1 year by default
  return "1y";
};

export const computeDataBasedOnInterval = (
  startDate: string,
  endDate: string,
  existingData: CHART_DATA_VALUE_TYPE[],
  dateOffset?: string,
) => {
  // get the interval
  const interval = getIntervalForHistogram(startDate, endDate);
  const match = RegExp(/^(\d+)([mhdwMy])$/).exec(interval);
  const timestamps: CHART_DATA_VALUE_TYPE[] = [];
  if (!dateOffset) {
    dateOffset = "+00:00";
  }

  if (match && existingData.length) {
    const value = parseInt(match[1]);
    const unit = match[2] as moment.unitOfTime.DurationConstructor;
    let currentObj = moment(startDate).utcOffset(dateOffset);
    const endObj = moment(endDate).utcOffset(dateOffset);

    // set the sub-respective value to min, as ess performs aggs based on this
    if (unit == "m") {
      currentObj.set({ second: 0 });
      endObj.set({ second: 0 });
    } else if (unit == "h") {
      currentObj.set({ minute: 0, second: 0 });
      endObj.set({ minute: 0, second: 0 });
    } else if (unit == "d") {
      currentObj.set({ hour: 0, minute: 0, second: 0 });
      endObj.set({ hour: 0, minute: 0, second: 0 });
    } else if (unit == "M") {
      currentObj.set({ date: 1, hour: 0, minute: 0, second: 0 });
      endObj.set({ date: 1, hour: 0, minute: 0, second: 0 });
    } else {
      currentObj.set({ month: 1, date: 1, hour: 0, minute: 0, second: 0 });
      endObj.set({ month: 1, date: 1, hour: 0, minute: 0, second: 0 });
    }
    let existingDataObj;
    let dataIndex = 0;
    if (!Array.isArray(existingData) || existingData.length === 0) {
      dataIndex = -1;
    } else {
      existingDataObj = moment(existingData[dataIndex].label);
    }

    while (currentObj.isSameOrBefore(endObj)) {
      const currDateValue = currentObj.format("YYYY-MM-DD HH:mm:ss");
      if (existingDataObj && existingDataObj.isSameOrBefore(currentObj)) {
        timestamps.push({
          ...existingData[dataIndex],
          label: currDateValue,
        });
        if (dataIndex >= existingData.length - 1) {
          existingDataObj = null;
        } else {
          dataIndex++;
          existingDataObj = moment(existingData[dataIndex].label);
        }
      } else {
        timestamps.push({
          label: currDateValue,
          value: [],
        });
      }
      currentObj = currentObj.add(value, unit);
    }
  }
  return timestamps;
};
