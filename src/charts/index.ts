import { colors, defaultColor } from "../theme";
import { LABEL_MAPPING_TYPE } from "../types";

import "./charts.css";

export * from "./bar";
export * from "./table";
export * from "./donut";
export * from "./histogram";

export type CHART_DATA_VALUE_TYPE = {
  label: string | number;
  mappedLabel?: string;
  color?: string;
  hits?: Record<string, string | null>[];
  value: number | string | CHART_DATA_VALUE_TYPE[];
};

// Type guard to check if a value is of type CHART_DATA_VALUE_TYPE
function isChartDataValueType(data: any): data is CHART_DATA_VALUE_TYPE {
  if (!data) {
    return false;
  }

  if (typeof data.label !== "string" && typeof data.label !== "number") {
    return false;
  }

  if (data.mappedLabel !== undefined && typeof data.mappedLabel !== "string") {
    return false;
  }

  if (data.color !== undefined && typeof data.color !== "string") {
    return false;
  }

  if (typeof data.value === "string" || typeof data.value === "number") {
    return true;
  }

  if (Array.isArray(data.value)) {
    return data.value.every(isChartDataValueType);
  }

  return false;
}

export function isChartDataValueArrayType(
  data: any,
): data is CHART_DATA_VALUE_TYPE[] {
  if (Array.isArray(data)) {
    return data.every(isChartDataValueType);
  }

  return false;
}

export function getColor(autoColorIndex: number) {
  let color = "";
  if (autoColorIndex < colors.length) {
    color = colors[autoColorIndex++];
  } else {
    let addVal = autoColorIndex * 20;
    addVal += 20;

    let green = parseInt(defaultColor.slice(2, 4), 16) + (addVal -= 20); // Next 2 characters
    let red = parseInt(defaultColor.slice(0, 2), 16) + (addVal -= 20); // First 2 characters
    let blue = parseInt(defaultColor.slice(4, 6), 16) + (addVal -= 20); // Last 2 characters

    // Increment each component (clamp to 0-255 if needed)
    red = Math.min(red, 255);
    green = Math.min(green, 255);
    blue = Math.min(blue, 255);

    // Convert each component back to a 2-character hex string
    let incrementedHex = (
      red.toString(16).padStart(2, "0") +
      green.toString(16).padStart(2, "0") +
      blue.toString(16).padStart(2, "0")
    ).toUpperCase();

    color = "#" + incrementedHex;
  }

  return color;
}

export function addColorNestedBarResData(
  data: CHART_DATA_VALUE_TYPE[],
  mappings: LABEL_MAPPING_TYPE,
) {
  let autoColorIndex = 0;

  function dfsMapNestedChartData(curData: CHART_DATA_VALUE_TYPE[]) {
    for (let i = 0; i < curData.length; i++) {
      const cur = curData[i];
      if (Array.isArray(cur.value)) {
        dfsMapNestedChartData(cur.value);
      } else {
        if (mappings[cur.label]) {
          const availableMapping = mappings[cur.label];
          const color = availableMapping.color;
          const value = availableMapping.value;

          if (color) cur.color = color;
          else cur.color = getColor(autoColorIndex++);

          if (value) {
            cur.mappedLabel = value;
          }
        }
        // no mapping then directly add a default color
        else {
          cur.color = getColor(autoColorIndex++);
        }
      }
    }
  }

  dfsMapNestedChartData(data);

  return data;
}

export function convertToMutableData(rootData: CHART_DATA_VALUE_TYPE[]) {
  function dfsChartData(curData: CHART_DATA_VALUE_TYPE[]) {
    const transData: CHART_DATA_VALUE_TYPE[] = [];

    for (let i = 0; i < curData.length; i++) {
      const cur = curData[i];

      const curTransData = {
        ...cur,
        label: cur.label,
        mappedLabel: "",
        color: "",
      } as CHART_DATA_VALUE_TYPE;

      if (Array.isArray(cur.value)) {
        curTransData.value = dfsChartData(cur.value);
      } else {
        curTransData.value = cur.value;
      }

      transData.push(curTransData);
    }

    return transData;
  }

  return dfsChartData(rootData);
}
