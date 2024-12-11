import moment from "moment";
import { CHART_DATA_VALUE_TYPE } from "./charts";

// NOTE: this lsq-unified-dashboard-root value is also referenced in
// the file postcss.config.js
// so chnaging this will break all the css
// so update the postcss.config.js as well
export const LSQ_DASHBOARD_ROOT_ELEM_ID = "lsq-unified-dashboard-root";

type FIXED_INTERVAL_MAPPING = {
  [key: string]: {
    ms: number;
    allowedMultiples?: number[];
    toString: string;
  };
};
type CALENDER_INTERVAL_MAPPING = {
  [key: string]: {
    expectedDataPoints?: number[];
    momentEquivalentNotation?: moment.unitOfTime.DurationConstructor;
    toString: string;
  };
};
const fixedIntervalMapping: FIXED_INTERVAL_MAPPING = {
  s: {
    ms: 1000,
    toString: "Second(s)",
  },
  m: {
    ms: 60 * 1000,
    allowedMultiples: [30, 15, 10, 5, 4, 2, 1],
    toString: "Minute(s)",
  },
  h: {
    ms: 60 * 60 * 1000,
    allowedMultiples: [12, 6, 4, 2, 1],
    toString: "Hour(s)",
  },
  d: {
    ms: 24 * 60 * 60 * 1000,
    allowedMultiples: [15, 10, 5, 3, 2, 1],
    toString: "Day(s)",
  },
};

const calenderIntervalMapping: CALENDER_INTERVAL_MAPPING = {
  M: { expectedDataPoints: [8, 16], toString: "Month" },
  q: {
    expectedDataPoints: [16, 48],
    momentEquivalentNotation: "Q",
    toString: "Quarter",
  },
  y: {
    toString: "Year",
  },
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
  for (const timeUnit in fixedIntervalMapping) {
    // check in fixed interval
    const timeMapping = fixedIntervalMapping[timeUnit];
    if (!timeMapping.allowedMultiples) {
      // In case of seconds keep the interval as 30 seconds if less than 8min
      if (timeDifference < 8 * 60 * 1000) {
        return `30${timeUnit}`;
      }
    } else {
      for (const multiple of timeMapping.allowedMultiples) {
        const intervalInDataPoints = Math.round(
          timeDifference / (multiple * timeMapping.ms),
        );
        // Make sure that if we can divide it into 8 to 16 data points
        if (8 <= intervalInDataPoints && 16 >= intervalInDataPoints) {
          prevMultiple = multiple;
        } else if (prevMultiple) break;
      }
      if (prevMultiple) return `${prevMultiple}${timeUnit}`;
    }
  }
  // check in calender interval
  const momentDiffInMonths = moment(endDate).diff(moment(startDate), "months");
  for (const timeUnit in calenderIntervalMapping) {
    if (
      calenderIntervalMapping[timeUnit].expectedDataPoints &&
      calenderIntervalMapping[timeUnit].expectedDataPoints[0] <=
        momentDiffInMonths &&
      calenderIntervalMapping[timeUnit].expectedDataPoints[1] >=
        momentDiffInMonths
    ) {
      return `1${timeUnit}`;
    }
  }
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
  const match = RegExp(/^(\d+)([A-Za-z])$/).exec(interval);
  const timestamps: CHART_DATA_VALUE_TYPE[] = [];
  if (!dateOffset) {
    dateOffset = "+00:00";
  }

  if (match && existingData.length) {
    const value = parseInt(match[1]);
    const unit = match[2] as moment.unitOfTime.DurationConstructor;
    let dataIndex = existingData.length - 1;
    const endObj = convertToUTC(endDate, dateOffset);
    const startObj = convertToUTC(startDate, dateOffset);
    let currTimestamp = convertToUTC(existingData[dataIndex].label, dateOffset);
    timestamps.push({
      ...existingData[dataIndex],
      label: currTimestamp.valueOf(),
    });
    while (currTimestamp.isBefore(endObj)) {
      currTimestamp.add(
        value,
        calenderIntervalMapping[unit]?.momentEquivalentNotation ?? unit,
      );
      timestamps.push({
        label: currTimestamp.valueOf(),
        value: [],
      });
    }
    // pop the last data point as its not required
    timestamps.pop();
    currTimestamp = convertToUTC(existingData[dataIndex].label, dateOffset);
    dataIndex--;
    while (currTimestamp.isAfter(startObj)) {
      currTimestamp.subtract(
        value,
        calenderIntervalMapping[unit]?.momentEquivalentNotation ?? unit,
      );
      if (
        dataIndex >= 0 &&
        currTimestamp.isSameOrAfter(
          convertToUTC(existingData[dataIndex].label, dateOffset),
        )
      ) {
        timestamps.unshift({
          ...existingData[dataIndex--],
          label: currTimestamp.valueOf(),
        });
      } else {
        timestamps.unshift({
          label: currTimestamp.valueOf(),
          value: [],
        });
      }
    }
    timestamps[0].label = startObj.valueOf();
  }
  return {
    mutableData: timestamps,
    dateHistogramInterval: match,
  };
};

const convertToUTC = (dateInString: string | number, dateOffset: string) => {
  const dateObj = moment(dateInString).utcOffset(0);
  const hours = parseInt(dateOffset.substring(1, 3));
  const minutes = parseInt(dateOffset.substring(4, 6));
  if (dateOffset[0] === "-") {
    dateObj.subtract(hours, "hours");
    dateObj.subtract(minutes, "minutes");
  } else {
    dateObj.add(hours, "hours");
    dateObj.add(minutes, "minutes");
  }
  return dateObj;
};

export const dateFormatter = (
  dateValue: number,
  dateFormat: string,
  interval: RegExpExecArray | null,
) => {
  let intervalInString = "1 year";
  if (interval)
    intervalInString = `${parseInt(interval[1])} ${fixedIntervalMapping[interval[2]]?.toString ?? calenderIntervalMapping[interval[2]]?.toString}`;
  const formattedString =
    moment(dateValue).utcOffset(0).format(dateFormat) +
    ` +  ${intervalInString}`;
  return formattedString;
};
