import axios from "axios";

import r123 from "./data/r123.json";
import r4 from "./data/r4.json";
import r5 from "./data/r5.json";
import r6 from "./data/r6.json";
import r7 from "./data/r7.json";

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

export interface API_AGGREGATION_TYPE {
  field: string;
  subAgg?: API_AGGREGATION_TYPE;
}

export type API_FILTER_TYPE = {
  key: string;
  value: string;
  operator: string;
}[];

export type API_RANGE_TYPE = {
  key: string;
  startDate: string;
  endDate: string;
};

export interface API_PAYLOAD_DATA_TYPE {
  filters: API_FILTER_TYPE;
  range?: API_RANGE_TYPE;
  aggregations: API_AGGREGATION_TYPE;
}

interface API_HANDLER_REQUEST_DATA_TYPE extends API_PAYLOAD_DATA_TYPE {
  token: string;
  url: string;
}

export const apiHandler = {
  GET: async (req: API_HANDLER_REQUEST_DATA_TYPE) => {
    if (localStorage.getItem("use-dummy-uds-apis") === "true") {
      return new Promise<CHART_DATA_TYPE | STAT_ROW_DATA_TYPE>((res) => {
        setTimeout(() => {
          const apiReqData = req.filters[0];
          // @ts-ignore
          if (apiReqData.isTab) {
            const apiRes =
              // @ts-ignore
              allData[apiReqData.name as string].tabs[apiReqData.id];

            res(apiRes);
          } else {
            // @ts-ignore
            const apiRes = allData[apiReqData.name as string][apiReqData.id];
            res(apiRes);
          }
        }, 1000);
      });
    } else {
      const postBody = {
        filters: req.filters,
        range: req.range,
        aggregation: req.aggregations,
      };

      return axios.post(req.url, postBody, {
        headers: {
          Authorization: req.token,
        },
      });
    }
  },
  POST: async () => {
    return new Promise((res) => {
      setTimeout(() => {
        const apiRes = { ...r4 };
        res(apiRes);
      }, 1000);
    });
  },
};
