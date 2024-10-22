import r123 from "./data/r123.json";
import r4 from "./data/r4.json";
import r5 from "./data/r5.json";
import r6 from "./data/r6.json";
import r7 from "./data/r7.json";

import { API_DATA_TYPE, LABEL_MAPPING_TYPE } from "./types";
import { STAT_ROW_DATA_TYPE } from "./row/stat-column/stat-column";
import { colors, defaultColor } from "./theme";

const allData = {
  r123,
  r4,
  r5,
  r6,
  r7,
};

interface RAW_TABULAR_DATA_TYPE {
  data: {
    [key: string]: string;
  }[];
}

export interface TABLE_DATA_TYPE {
  thead?: {
    key: string;
    mappedKey?: string;
  }[];
  tbody?: {
    [key: string]: string;
  }[];
}

type CHART_DATA_VALUE_TYPE = {
  [key: string]: number | string | CHART_DATA_VALUE_TYPE[];
};
export interface CHART_DATA_TYPE {
  series: CHART_DATA_VALUE_TYPE[];
}

// simulating api call
export const apiHandler = {
  GET: async (req: API_DATA_TYPE) => {
    return new Promise<CHART_DATA_TYPE | TABLE_DATA_TYPE | STAT_ROW_DATA_TYPE>(
      (res, rej) => {
        setTimeout(() => {
          if (req.payload.isTab) {
            const apiRes =
              // @ts-ignore
              allData[req.payload.name as string].tabs[req.payload.id];

            res(globalResponseDataMapper(apiRes, req.mappings));
          } else {
            // @ts-ignore
            const apiRes = allData[req.payload.name as string][req.payload.id];
            res(globalResponseDataMapper(apiRes, req.mappings));
          }
        }, 1000);
      },
    );
  },
  POST: async () => {
    return new Promise((res, rej) => {
      setTimeout(() => {
        const apiRes = { ...r4 };
        res(apiRes);
      }, 1000);
    });
  },
};

const tabularDataTransformer = (
  res: RAW_TABULAR_DATA_TYPE,
): TABLE_DATA_TYPE => {
  if (res.data.length > 0) {
    const thead = Object.keys(res.data[0]).map((k) => ({
      key: k,
      mappedKey: "",
    }));
    const tbody = res.data;

    return {
      tbody,
      thead,
    };
  } else {
    return {
      tbody: [],
      thead: [],
    };
  }
};

function globalResponseDataMapper(
  data: CHART_DATA_TYPE | RAW_TABULAR_DATA_TYPE | STAT_ROW_DATA_TYPE,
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

  function dfsMapNestedChartData(curData: CHART_DATA_VALUE_TYPE) {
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

  function mapTableResData(curData: TABLE_DATA_TYPE) {
    if (curData.thead) {
      for (const curThead of curData.thead) {
        const mappingData = mappings[curThead.key];
        if (mappingData && mappingData.value) {
          curThead.mappedKey = mappingData.value;
        }
      }
    }
  }

  let normalizedData: CHART_DATA_TYPE | TABLE_DATA_TYPE | STAT_ROW_DATA_TYPE;
  if ("data" in data) {
    normalizedData = tabularDataTransformer(data);
  } else {
    normalizedData = data;
  }

  if (mappings) {
    if ("series" in normalizedData) {
      for (const curData of normalizedData.series) {
        dfsMapNestedChartData(curData);
      }
    }

    if ("thead" in normalizedData) {
      mapTableResData(normalizedData);
    }
  }

  return normalizedData;
}
