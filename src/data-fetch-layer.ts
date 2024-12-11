import axios from "axios";

import { r1 } from "./data/r1";
import { r2 } from "./data/r2";
import { r3 } from "./data/r3";
import { r4 } from "./data/r4";
import { r5 } from "./data/r5";
import { r6 } from "./data/r6";

import { globalCommunicator } from "./inter-module-communicator";
import {
  BAR_CHART_RESPONSE_DATA_TYPE,
  TABULAR_CHART_RESPONSE_DATA_TYPE,
} from "./reducer";
import { getIntervalForHistogram } from "./common";

const allData = {
  r1,
  r2,
  r3,
  r4,
  r5,
  r6,
};

interface API_AGGREGATION_TYPE {
  field: string;
  func?: string;
  funcMeta?: {
    interval: string;
    timezone?: string;
  };
  subAgg?: API_AGGREGATION_TYPE;
}

export interface CONFIG_API_AGGREGATION_TYPE {
  endpoint: string;
  isFlatData?: boolean;
  aggr: API_AGGREGATION_TYPE;
  filters: API_FILTER_TYPE;
  mockFilters?: API_FILTER_TYPE;
}

export type API_FILTER_TYPE = {
  key: string;
  value?: string;
  values?: string[];
  operator: string;
}[];

export type API_RANGE_TYPE = {
  key: string;
  startDate: string;
  endDate: string;
};

export interface API_PAYLOAD_DATA_TYPE {
  globalFilters: API_FILTER_TYPE;
  range?: API_RANGE_TYPE;
  aggregations: CONFIG_API_AGGREGATION_TYPE[];
}

interface POST_BODY_TYPE {
  filters: API_FILTER_TYPE;
  range?: API_RANGE_TYPE;
  aggregation: API_AGGREGATION_TYPE;
}

interface API_HANDLER_REQUEST_DATA_TYPE extends API_PAYLOAD_DATA_TYPE {
  host: string;
  dateOffset?: string;
}

// a temperary logic to use mock APIs
const filterKey =
  localStorage.getItem("use-dummy-uds-apis") === "true"
    ? "mockFilters"
    : "filters";

let isfetchTokenInprogress = false;

const fakeAxios = {
  post: (aggrResIndex: number, postBody: POST_BODY_TYPE) => {
    return new Promise<{
      data: TABULAR_CHART_RESPONSE_DATA_TYPE | BAR_CHART_RESPONSE_DATA_TYPE;
    }>((res, rej) => {
      setTimeout(() => {
        const apiReqData = postBody.filters[0];

        let curDataPtr;
        // @ts-ignore
        if (apiReqData.isTab) {
          curDataPtr =
            // @ts-ignore
            allData[apiReqData.name as string][apiReqData.id].tabs[
              // @ts-ignore
              apiReqData.tabId
            ].aggr[aggrResIndex];
        } else {
          curDataPtr =
            // @ts-ignore
            allData[apiReqData.name as string][apiReqData.id].aggr[
              aggrResIndex
            ];
        }

        if (curDataPtr) {
          let fieldPtr = { ...postBody.aggregation };

          // nested aggregation, for bar chart data
          if (curDataPtr[fieldPtr.field]) {
            curDataPtr = curDataPtr[fieldPtr.field];

            // loop to reach the last leaf field node
            // because for fetching nested aggregations
            // the api call is made everytime to reach the current last result
            // last till the aggr.subAggr is available
            while (fieldPtr.subAgg) {
              fieldPtr = fieldPtr.subAgg;

              // @ts-ignore
              curDataPtr = curDataPtr[fieldPtr.field];
            }

            res({
              // axios data object
              data: {
                data: curDataPtr.value,
              } as
                | TABULAR_CHART_RESPONSE_DATA_TYPE
                | BAR_CHART_RESPONSE_DATA_TYPE,
            });
          } else {
            // its a flat data
            res({
              // axios data object
              data: {
                data: curDataPtr.data,
              } as TABULAR_CHART_RESPONSE_DATA_TYPE,
            });
          }
        } else {
          res({
            // axios data object
            data: {
              data: [],
            } as unknown as
              | TABULAR_CHART_RESPONSE_DATA_TYPE
              | BAR_CHART_RESPONSE_DATA_TYPE,
          });
        }
      }, 1000);
    });
  },
};

const postMethodApiCaller = async (
  aggrIndex: number,
  postBody: POST_BODY_TYPE,
  url: string,
) => {
  // if fake delay is added, execute it
  await new Promise((res, rej) => {
    const timerCount = localStorage.getItem("use-dummy-uds-apis-timeout");
    let timeCountNumber = 0;
    if (timerCount) {
      timeCountNumber = parseInt(timerCount);
    }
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
    const res = await fakeAxios.post(aggrIndex, postBody);
    return res.data;
  } else {
    const res = await axios.post<
      TABULAR_CHART_RESPONSE_DATA_TYPE | BAR_CHART_RESPONSE_DATA_TYPE
    >(url, postBody, {
      headers: {
        Authorization: globalCommunicator.token,
      },
    });

    return res.data;
  }
};

export const apiHandler = {
  GET: async (req: API_HANDLER_REQUEST_DATA_TYPE) => {
    const dfsAggrNodes = async (
      aggrIndex: number,
      url: string,
      aggr: API_AGGREGATION_TYPE,
      subAggr?: API_AGGREGATION_TYPE,
    ): Promise<BAR_CHART_RESPONSE_DATA_TYPE> => {
      const filters = [
        // @ts-ignore
        ...req.aggregations[aggrIndex][filterKey],
        ...req.globalFilters,
      ];

      const postBody = {
        filters,
        range: req.range,
        aggregation: aggr,
      };

      let parentRes = (await postMethodApiCaller(
        aggrIndex,
        postBody,
        url,
      )) as BAR_CHART_RESPONSE_DATA_TYPE;

      if (subAggr) {
        aggr.subAgg = {
          field: subAggr.field,
        };

        const childRes = await dfsAggrNodes(
          aggrIndex,
          url,
          aggr,
          subAggr.subAgg,
        );

        parentRes = mergeParentChildRes(parentRes, childRes);
      }

      return parentRes;
    };

    const allRes: (
      | TABULAR_CHART_RESPONSE_DATA_TYPE
      | BAR_CHART_RESPONSE_DATA_TYPE
    )[] = [];

    for (let i = 0; i < req.aggregations.length; ++i) {
      const { aggr, endpoint, isFlatData } = req.aggregations[i];
      const url = req.host + endpoint;
      const aggregation = addAggregationFuncMeta({ ...aggr }, req);

      // @ts-ignore
      const filters = [...req.aggregations[i][filterKey], ...req.globalFilters];

      let res: TABULAR_CHART_RESPONSE_DATA_TYPE | BAR_CHART_RESPONSE_DATA_TYPE;
      if (isFlatData) {
        // if the the API response data is flat
        // there is no need to perform recursive API calls
        // based on the nested aggregations
        const postBody = {
          filters,
          range: req.range,
          aggregation: aggregation,
        };

        res = await postMethodApiCaller(i, postBody, url);
      } else {
        const curAggr = aggregation;
        res = await dfsAggrNodes(
          i,
          url,
          { field: curAggr.field },
          curAggr.subAgg,
        );
      }

      allRes.push(res);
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

function mergeParentChildRes(
  parentRes: BAR_CHART_RESPONSE_DATA_TYPE,
  childRes: BAR_CHART_RESPONSE_DATA_TYPE,
) {
  const rootParentNode = parentRes.data;
  const rootChildNode = childRes.data;

  // dervied type from BAR_CHART_RESPONSE_DATA_TYPE -> BAR_RES_DATA_ATTRIBUTE_TYPE
  type BAR_RES_DATA_ATTRIBUTE_TYPE = ReturnType<() => typeof rootParentNode>;

  const dfsBarResMerger = (
    curParentNode: BAR_RES_DATA_ATTRIBUTE_TYPE,
    curChildNode: BAR_RES_DATA_ATTRIBUTE_TYPE,
  ) => {
    const mergedRes: BAR_RES_DATA_ATTRIBUTE_TYPE = [];

    for (let i = 0; i < curChildNode.length; i++) {
      const pElem = curParentNode[i];
      const cElem = curChildNode[i];

      if (pElem && cElem) {
        if (pElem.label === cElem.label) {
          if (Array.isArray(pElem.value) && Array.isArray(cElem.value)) {
            const mergedNode = dfsBarResMerger(pElem.value, cElem.value);
            mergedRes.push({
              label: pElem.label,
              value: mergedNode,
            });
          } else {
            const curData = {
              label: pElem.label,
              value: cElem.value,
            };

            mergedRes.push(curData);
          }
        }
      }
    }

    return mergedRes;
  };

  // TODO: merge the parent and child nodes
  // parentRes.data = dfsBarResMerger(rootParentNode, rootChildNode);

  return parentRes;
}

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
      (error.response.status === 403 || error.response.status === 401) &&
      !originalRequest._retry
    ) {
      try {
        return await handleGetToken(originalRequest);
      } catch (retryError) {
        // Handle retry error if needed
        return Promise.reject(retryError);
      }
    }

    // For other errors or if already retried, reject the promise with the error
    return Promise.reject(error);
  },
);

const handleGetToken = async (originalRequest: any) => {
  const waitForAuthTokenRefesh = async () => {
    return new Promise((resolve, reject) => {
      const intervalId = setInterval(() => {
        try {
          if (!isfetchTokenInprogress) {
            clearInterval(intervalId);
            resolve(true);
          }
        } catch (error) {
          clearInterval(intervalId);
          reject(error);
        }
      }, 100);
    });
  };

  originalRequest._retry = true; // Mark the request as retried to avoid infinite loops

  if (!isfetchTokenInprogress) {
    isfetchTokenInprogress = true;

    // Reattempt the get auth token request again
    if (globalCommunicator.getToken) {
      globalCommunicator.token = await globalCommunicator.getToken();
      isfetchTokenInprogress = false;
    }
  } else {
    // wait till the token is fetched, then contiue the request
    await waitForAuthTokenRefesh();
  }
  originalRequest.headers.Authorization = globalCommunicator.token;
  return await axios(originalRequest);
};

function addAggregationFuncMeta(
  aggregation: API_AGGREGATION_TYPE,
  req: API_HANDLER_REQUEST_DATA_TYPE,
) {
  if (
    aggregation.func === "date_histogram" &&
    !aggregation.funcMeta?.interval
  ) {
    // creating mutable funcMeta as aggregation.funcMeta is part of redux store
    let funcMeta;
    if (aggregation.funcMeta) {
      funcMeta = { ...aggregation.funcMeta };
    } else {
      funcMeta = {
        interval: "",
        timezone: "",
      };
    }
    if (req.range && !funcMeta.interval) {
      funcMeta.interval = getIntervalForHistogram(
        req.range.startDate,
        req.range.endDate,
      );
    }
    if (req.dateOffset && !funcMeta.timezone) {
      funcMeta.timezone = req.dateOffset;
    }
    aggregation.funcMeta = funcMeta;
  }
  return aggregation;
}
