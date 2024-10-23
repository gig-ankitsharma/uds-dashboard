import r123 from "./data/r123.json";
import r4 from "./data/r4.json";
import r5 from "./data/r5.json";
import r6 from "./data/r6.json";
import r7 from "./data/r7.json";

import { API_DATA_TYPE } from "./types";
import { STAT_ROW_DATA_TYPE } from "./row/stat-column/stat-column";

const allData = {
  r123,
  r4,
  r5,
  r6,
  r7,
};

export type CHART_DATA_VALUE_TYPE = {
  [key: string]: number | string | CHART_DATA_VALUE_TYPE[];
};
export interface CHART_DATA_TYPE {
  data: CHART_DATA_VALUE_TYPE[];
}

// simulating api call
export const apiHandler = {
  GET: async (req: API_DATA_TYPE) => {
    return new Promise<CHART_DATA_TYPE | STAT_ROW_DATA_TYPE>((res, rej) => {
      setTimeout(() => {
        if (req.payload.isTab) {
          const apiRes =
            // @ts-ignore
            allData[req.payload.name as string].tabs[req.payload.id];

          res(apiRes);
        } else {
          // @ts-ignore
          const apiRes = allData[req.payload.name as string][req.payload.id];
          res(apiRes);
        }
      }, 1000);
    });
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
