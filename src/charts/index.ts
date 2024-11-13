import { CHART_DATA_TYPE, CHART_DATA_VALUE_TYPE } from "../data-fetch-layer";
import { colors, defaultColor } from "../theme";
import { LABEL_MAPPING_TYPE } from "../types";

import "./charts.css";

export * from "./bar";
export * from "./table";
export * from "./donut";
export * from "./histogram";

export function barAndDonutResponseDataMapper(
  data: CHART_DATA_TYPE,
  mappings?: LABEL_MAPPING_TYPE,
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
  function dfsMapNestedChartData(curData: CHART_DATA_VALUE_TYPE) {
    if (mappings && typeof mappings === "object") {
      for (const key in curData) {
        if (typeof curData[key] === "string") {
          if (mappings[curData[key]]) {
            const color = mappings[curData[key]].color;
            const value = mappings[curData[key]].value;

            if (color) curData.color = color;
            else curData.color = getColor();

            if (value) {
              curData.mappedLabel = value;
            }
          }
          // no mapping then directly add a default color
          else {
            curData.color = getColor();
          }
        } else {
          if (Array.isArray(curData[key])) {
            for (const curSubData of curData[key]) {
              dfsMapNestedChartData(curSubData);
            }
          }
        }
      }
    }
  }

  if (mappings) {
    if ("data" in data) {
      for (const curData of data.data) {
        dfsMapNestedChartData(curData);
      }
    }
  }

  return data;
}
