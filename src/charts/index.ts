import { colors, defaultColor } from "../theme";
import { LABEL_MAPPING_TYPE } from "../types";

import "./charts.css";

export * from "./bar";
export * from "./table";
export * from "./donut";
export * from "./histogram";

export type CHART_DATA_VALUE_TYPE = {
  label: string;
  mappedLabel?: string;
  value: number | string | CHART_DATA_VALUE_TYPE[];
  color?: string;
};

// TODO: convert this to redux action
export function addColorNestedBarResData(
  data: CHART_DATA_VALUE_TYPE[],
  mappings: LABEL_MAPPING_TYPE,
) {
  let autoColorIndex = 0;
  let currentDefaultColor = defaultColor;

  function getColor() {
    let color = "";
    if (autoColorIndex < colors.length) {
      color = colors[autoColorIndex++];
    } else {
      const hexToDec = parseInt(currentDefaultColor, 16);
      color = currentDefaultColor = (hexToDec + 100)
        .toString(16)
        .padStart(6, "0");

      color = "#" + color;
    }

    return color;
  }

  // TODO: the curData comes from redux store and is immutable
  // need to use dispatch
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
          else cur.color = getColor();

          if (value) {
            cur.mappedLabel = value;
          }
        }
        // no mapping then directly add a default color
        else {
          cur.color = getColor();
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
