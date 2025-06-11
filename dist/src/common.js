import moment from "moment";
// NOTE: this lsq-unified-dashboard-root value is also referenced in
// the file postcss.config.js
// so chnaging this will break all the css
// so update the postcss.config.js as well
export const LSQ_DASHBOARD_ROOT_ELEM_ID = "lsq-unified-dashboard-root";
const fixedIntervalMapping = {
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
const calenderIntervalMapping = {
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
export const arrayToObject = (array = [], getKey) => array.reduce((obj, cur) => {
    const key = getKey(cur);
    return Object.assign(Object.assign({}, obj), { [key]: cur });
}, {});
export const addAlphaToHex = (hex, alphaPercentage) => {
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
export const getIntervalForHistogram = (startDate, endDate) => {
    const timeDifference = new Date(endDate).getTime() - new Date(startDate).getTime();
    let prevMultiple = null;
    for (const timeUnit in fixedIntervalMapping) {
        // check in fixed interval
        const timeMapping = fixedIntervalMapping[timeUnit];
        if (!timeMapping.allowedMultiples) {
            // In case of seconds keep the interval as 30 seconds if less than 8min
            if (timeDifference < 8 * 60 * 1000) {
                return `30${timeUnit}`;
            }
        }
        else {
            for (const multiple of timeMapping.allowedMultiples) {
                const intervalInDataPoints = Math.round(timeDifference / (multiple * timeMapping.ms));
                // Make sure that if we can divide it into 8 to 16 data points
                if (8 <= intervalInDataPoints && 16 >= intervalInDataPoints) {
                    prevMultiple = multiple;
                }
                else if (prevMultiple)
                    break;
            }
            if (prevMultiple)
                return `${prevMultiple}${timeUnit}`;
        }
    }
    // check in calender interval
    const momentDiffInMonths = moment(endDate).diff(moment(startDate), "months");
    for (const timeUnit in calenderIntervalMapping) {
        if (calenderIntervalMapping[timeUnit].expectedDataPoints &&
            calenderIntervalMapping[timeUnit].expectedDataPoints[0] <=
                momentDiffInMonths &&
            calenderIntervalMapping[timeUnit].expectedDataPoints[1] >=
                momentDiffInMonths) {
            return `1${timeUnit}`;
        }
    }
    return "1y";
};
export const computeDataBasedOnInterval = (startDate, endDate, existingData, dateOffset) => {
    var _a, _b, _c, _d;
    // get the interval
    const interval = getIntervalForHistogram(startDate, endDate);
    const match = RegExp(/^(\d+)([A-Za-z])$/).exec(interval);
    const timestamps = [];
    if (!dateOffset) {
        dateOffset = "+00:00";
    }
    if (match && existingData.length) {
        const value = parseInt(match[1]);
        const unit = match[2];
        let dataIndex = existingData.length - 1;
        const endObj = convertToUTC(endDate, dateOffset);
        const startObj = convertToUTC(startDate, dateOffset);
        let currTimestamp = convertToUTC(existingData[dataIndex].label, dateOffset);
        timestamps.push(Object.assign(Object.assign({}, existingData[dataIndex]), { label: currTimestamp.valueOf() }));
        while (currTimestamp.isBefore(endObj)) {
            currTimestamp.add(value, (_b = (_a = calenderIntervalMapping[unit]) === null || _a === void 0 ? void 0 : _a.momentEquivalentNotation) !== null && _b !== void 0 ? _b : unit);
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
            currTimestamp.subtract(value, (_d = (_c = calenderIntervalMapping[unit]) === null || _c === void 0 ? void 0 : _c.momentEquivalentNotation) !== null && _d !== void 0 ? _d : unit);
            if (dataIndex >= 0 &&
                currTimestamp.isSameOrAfter(convertToUTC(existingData[dataIndex].label, dateOffset))) {
                timestamps.unshift(Object.assign(Object.assign({}, existingData[dataIndex--]), { label: currTimestamp.valueOf() }));
            }
            else {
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
const convertToUTC = (dateInString, dateOffset) => {
    const dateObj = moment(dateInString).utcOffset(0);
    const hours = parseInt(dateOffset.substring(1, 3));
    const minutes = parseInt(dateOffset.substring(4, 6));
    if (dateOffset[0] === "-") {
        dateObj.subtract(hours, "hours");
        dateObj.subtract(minutes, "minutes");
    }
    else {
        dateObj.add(hours, "hours");
        dateObj.add(minutes, "minutes");
    }
    return dateObj;
};
export const dateFormatter = (dateValue, dateFormat, interval) => {
    var _a, _b, _c;
    let intervalInString = "1 year";
    if (interval)
        intervalInString = `${parseInt(interval[1])} ${(_b = (_a = fixedIntervalMapping[interval[2]]) === null || _a === void 0 ? void 0 : _a.toString) !== null && _b !== void 0 ? _b : (_c = calenderIntervalMapping[interval[2]]) === null || _c === void 0 ? void 0 : _c.toString}`;
    const formattedString = moment(dateValue).utcOffset(0).format(dateFormat) +
        ` +  ${intervalInString}`;
    return formattedString;
};
