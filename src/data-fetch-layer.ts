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

interface API_AGGREGATION_TYPE {
  field: string;
  subAgg?: API_AGGREGATION_TYPE;
}

type API_FILTER_TYPE = {
  key: string;
  value: string;
  operator: string;
}[];

interface API_PAYLOAD_TYPE {
  filters: API_FILTER_TYPE;
  range?: {
    key: string;
    startDate: string;
    endDate: string;
  };
  aggregations: API_AGGREGATION_TYPE;
}

export interface COL_INDEX_TYPE {
  parentId: number;
  childId: number;
  tabId?: number;
}

export interface API_REQUEST_TYPE {
  colIdIndexes: COL_INDEX_TYPE;
  payload: API_PAYLOAD_TYPE;
}

// TODO: integrate with the UdsApiHandler to call the UDS APIs
// const UdsApiHandler = () => {
//   let data = {
//     filters: [
//       {
//         key: "Client",
//         value: "System",
//         operator: "EQUAL",
//       },
//       {
//         key: "Stage",
//         value: "Closed",
//         operator: "EQUAL",
//       },
//       {
//         key: "RequestStatus",
//         value: "Error",
//         operator: "EQUAL",
//       },
//     ],
//     range: {
//       key: "@timestamp",
//       startDate: "2021-01-01T00:00:00.000Z",
//       endDate: "2024-12-08T06:30:00.544Z",
//     },
//     sortBy: [
//       {
//         key: "@timestamp",
//         order: "DESC",
//       },
//     ],
//     aggregation: {
//       field: "FunctionName",
//       subAgg: {
//         field: "ErrorReason",
//       },
//     },
//   };

//   return axios.post(
//     "https://lsq-dashboard-us11.dev.lsqmarketplaceqa.com/v1/es/dashboard/tabular",
//     data,
//     {
//       headers: {
//         Authorization: "eyJhbGciOiJSUzI1N...EO_xQuoA",
//       },
//     },
//   );
// };

// simulating api call
export const apiHandler = {
  GET: async (req: API_PAYLOAD_TYPE) => {
    return new Promise<CHART_DATA_TYPE | STAT_ROW_DATA_TYPE>((res) => {
      setTimeout(() => {
        // @ts-ignore
        if (req.filters.isTab) {
          const apiRes =
            // @ts-ignore
            allData[req.filters.name as string].tabs[req.filters.id];

          res(apiRes);
        } else {
          // @ts-ignore
          const apiRes = allData[req.filters.name as string][req.filters.id];
          res(apiRes);
        }
      }, 1000);
    });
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
