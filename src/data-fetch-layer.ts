import axios from "axios";

import r1 from "./data/r1.json";
import r5 from "./data/r5.json";
import r6 from "./data/r6.json";
import r7 from "./data/r7.json";

import { globalCommunicator } from "./inter-module-communicator";
import {
  BAR_CHART_RESPONSE_DATA_TYPE,
  TABULAR_CHART_RESPONSE_DATA_TYPE,
} from "./reducer";

const allData = {
  r1,
  r5,
  r6,
  r7,
};

export interface API_AGGREGATION_TYPE {
  field: string;
  subAgg?: API_AGGREGATION_TYPE[];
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
  aggregations: API_AGGREGATION_TYPE[];
}

interface POST_BODY_TYPE {
  filters: API_FILTER_TYPE;
  range?: API_RANGE_TYPE;
  aggregation: API_AGGREGATION_TYPE;
}

interface API_HANDLER_REQUEST_DATA_TYPE extends API_PAYLOAD_DATA_TYPE {
  token: string;
  url: string;
}

const fakeAxios = {
  post: (aggrResIndex: number, postBody: POST_BODY_TYPE) => {
    return new Promise<
      TABULAR_CHART_RESPONSE_DATA_TYPE | BAR_CHART_RESPONSE_DATA_TYPE
    >((res, rej) => {
      setTimeout(() => {
        const apiReqData = postBody.filters[0];
        // @ts-ignore
        if (apiReqData.isTab) {
          const apiRes =
            // @ts-ignore
            allData[apiReqData.name as string].tabs[apiReqData.id].aggr[
              aggrResIndex
            ];

          res(apiRes);
        } else {
          const apiRes =
            // @ts-ignore
            allData[apiReqData.name as string][apiReqData.id].aggr[
              aggrResIndex
            ];
          res(apiRes);
        }
      }, 1000);
    });
  },
};

export const apiHandler = {
  GET: async (req: API_HANDLER_REQUEST_DATA_TYPE) => {
    const aggr = req.aggregations;

    const allRes: any[] = [];
    for (let i = 0; i < aggr.length; ++i) {
      const curAggr = aggr[i];
      const postBody = {
        filters: req.filters,
        range: req.range,
        aggregation: curAggr,
      };

      const timerCount = localStorage.getItem("use-dummy-uds-apis-timeout");
      let timeCountNumber = 0;
      if (timerCount) {
        timeCountNumber = parseInt(timerCount);
      }

      await new Promise((res, rej) => {
        setTimeout(() => {
          res(true);
        }, timeCountNumber);
      });

      if (localStorage.getItem("use-dummy-uds-apis-error") === "true") {
        throw {
          message: "Request failed with status code 500",
          name: "FakeError",
          code: "ERR_BAD_RESPONSE",
          status: 500,
        };
      }

      if (localStorage.getItem("use-dummy-uds-apis") === "true") {
        const res = await fakeAxios.post(i, postBody);

        allRes.push(res);
      } else {
        const res = await axios.post<
          TABULAR_CHART_RESPONSE_DATA_TYPE | BAR_CHART_RESPONSE_DATA_TYPE
        >(req.url, postBody, {
          headers: {
            Authorization: req.token,
          },
        });

        allRes.push(res.data);
      }
    }

    return allRes;
  },
  POST: async () => {
    return new Promise((res) => {
      setTimeout(() => {
        const apiRes = { ...r1 };
        res(apiRes);
      }, 1000);
    });
  },
};

// Add a request interceptor
axios.interceptors.request.use(
  function (config) {
    // Do something before request is sent
    return config;
  },
  function (error) {
    // Do something with request error
    return Promise.reject(error);
  },
);

// Add a response interceptor
axios.interceptors.response.use(
  function (response) {
    // Any status code that lie within the range of 2xx cause this function to trigger
    // Do something with response data
    return response;
  },
  async function (error) {
    // Any status codes that falls outside the range of 2xx cause this function to trigger
    // Do something with response error
    const originalRequest = error.config;

    // TODO: check if axios is giving error response as last time i checked it wasnt in firefox
    // Check if it's a 403 status and if it hasn't been retried yet
    if (
      error.response &&
      error.response.status === 403 &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true; // Mark the request as retried to avoid infinite loops

      try {
        // Reattempt the get auth token request again
        if (globalCommunicator.notifyTokenExpired) {
          originalRequest.headers.Authorization =
            await globalCommunicator.notifyTokenExpired();
          return await axios(originalRequest);
        }
      } catch (retryError) {
        // Handle retry error if needed
        return Promise.reject(retryError);
      }
    }

    // For other errors or if already retried, reject the promise with the error
    return Promise.reject(error);
  },
);
