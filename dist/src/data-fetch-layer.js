var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import axios from "axios";
import { r1 } from "./data/r1";
import { r2 } from "./data/r2";
import { r3 } from "./data/r3";
import { r4 } from "./data/r4";
import { r5 } from "./data/r5";
import { r6 } from "./data/r6";
import { r7 } from "./data/r7";
import { globalCommunicator } from "./inter-module-communicator";
import { getIntervalForHistogram } from "./common";
const allData = {
    r1,
    r2,
    r3,
    r4,
    r5,
    r6,
    r7,
};
// a temperary logic to use mock APIs
const filterKey = localStorage.getItem("use-dummy-uds-apis") === "true"
    ? "mockFilters"
    : "filters";
const fakeAxios = {
    post: (aggrResIndex, postBody) => {
        return new Promise((res, rej) => {
            setTimeout(() => {
                const apiReqData = postBody.filters[0];
                let curDataPtr;
                // @ts-ignore
                if (apiReqData.isTab) {
                    curDataPtr =
                        // @ts-ignore
                        allData[apiReqData.name][apiReqData.id].tabs[
                        // @ts-ignore
                        apiReqData.tabId].aggr[aggrResIndex];
                }
                else {
                    curDataPtr =
                        // @ts-ignore
                        allData[apiReqData.name][apiReqData.id].aggr[aggrResIndex];
                }
                if (curDataPtr) {
                    let fieldPtr = Object.assign({}, postBody.aggregation);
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
                            },
                        });
                    }
                    else {
                        // its a flat data
                        res({
                            // axios data object
                            data: {
                                data: curDataPtr.data,
                            },
                        });
                    }
                }
                else {
                    res({
                        // axios data object
                        data: {
                            data: [],
                        },
                    });
                }
            }, 1000);
        });
    },
};
const postMethodApiCaller = (aggrIndex, postBody, url) => __awaiter(void 0, void 0, void 0, function* () {
    // if fake delay is added, execute it
    yield new Promise((res, rej) => {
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
        const res = yield fakeAxios.post(aggrIndex, postBody);
        return res.data;
    }
    else {
        const res = yield axios.post(url, postBody, {
            headers: {
                Authorization: globalCommunicator.token,
            },
        });
        return res.data;
    }
});
export const apiHandler = {
    GET: (req) => __awaiter(void 0, void 0, void 0, function* () {
        const dfsAggrNodes = (aggrIndex, url, aggr, subAggr) => __awaiter(void 0, void 0, void 0, function* () {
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
            let parentRes = (yield postMethodApiCaller(aggrIndex, postBody, url));
            if (subAggr) {
                aggr.subAgg = {
                    field: subAggr.field,
                };
                const childRes = yield dfsAggrNodes(aggrIndex, url, aggr, subAggr.subAgg);
                parentRes = mergeParentChildRes(parentRes, childRes);
            }
            return parentRes;
        });
        const allRes = [];
        for (let i = 0; i < req.aggregations.length; ++i) {
            const { aggr, endpoint } = req.aggregations[i];
            const url = req.host + endpoint;
            const aggregation = addAggregationFuncMeta(Object.assign({}, aggr), req);
            // @ts-ignore
            const filters = [...req.aggregations[i][filterKey], ...req.globalFilters];
            const postBody = {
                filters,
                range: req.range,
                aggregation: aggregation,
            };
            const res = yield postMethodApiCaller(i, postBody, url);
            allRes.push(res);
        }
        return allRes;
    }),
    POST: () => __awaiter(void 0, void 0, void 0, function* () {
        return new Promise((res) => {
            setTimeout(() => {
                const apiRes = Object.assign({}, r1);
                res(apiRes);
            }, 1000);
        });
    }),
};
function mergeParentChildRes(parentRes, childRes) {
    const rootParentNode = parentRes.data;
    const rootChildNode = childRes.data;
    const dfsBarResMerger = (curParentNode, curChildNode) => {
        const mergedRes = [];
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
                    }
                    else {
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
axios.interceptors.request.use(function (config) {
    // Do something before request is sent
    return config;
}, function (error) {
    // Do something with request error
    return Promise.reject(error);
});
// Add a response interceptor
axios.interceptors.response.use(function (response) {
    // Any status code that lie within the range of 2xx cause this function to trigger
    // Do something with response data
    return response;
}, function (error) {
    return __awaiter(this, void 0, void 0, function* () {
        // Any status codes that falls outside the range of 2xx cause this function to trigger
        // Do something with response error
        const originalRequest = error.config;
        // TODO: check if axios is giving error response as last time i checked it wasnt in firefox
        // Check if it's a 403 status and if it hasn't been retried yet
        if (error.response &&
            (error.response.status === 403 || error.response.status === 401) &&
            !originalRequest._retry) {
            try {
                return yield handleGetToken(originalRequest);
            }
            catch (retryError) {
                // Handle retry error if needed
                return Promise.reject(retryError);
            }
        }
        // For other errors or if already retried, reject the promise with the error
        return Promise.reject(error);
    });
});
let isfetchTokenInprogress = false;
const handleGetToken = (originalRequest) => __awaiter(void 0, void 0, void 0, function* () {
    const waitForAuthTokenRefesh = () => __awaiter(void 0, void 0, void 0, function* () {
        return new Promise((resolve) => {
            const intervalId = setInterval(() => {
                if (!isfetchTokenInprogress) {
                    clearInterval(intervalId);
                    resolve(true);
                }
            }, 500);
        });
    });
    originalRequest._retry = true; // Mark the request as retried to avoid infinite loops
    if (!isfetchTokenInprogress) {
        isfetchTokenInprogress = true;
        // Reattempt the get auth token request again
        if (globalCommunicator.getToken) {
            globalCommunicator.token = yield globalCommunicator.getToken();
            isfetchTokenInprogress = false;
        }
    }
    else {
        // wait till the token is fetched, then contiue the request
        yield waitForAuthTokenRefesh();
    }
    originalRequest.headers.Authorization = globalCommunicator.token;
    return yield axios(originalRequest);
});
function addAggregationFuncMeta(aggregation, req) {
    var _a;
    if (aggregation.func === "date_histogram" &&
        !((_a = aggregation.funcMeta) === null || _a === void 0 ? void 0 : _a.interval)) {
        // creating mutable funcMeta as aggregation.funcMeta is part of redux store
        let funcMeta;
        if (aggregation.funcMeta) {
            funcMeta = Object.assign({}, aggregation.funcMeta);
        }
        else {
            funcMeta = {
                interval: "",
                timezone: "",
            };
        }
        if (req.range && !funcMeta.interval) {
            funcMeta.interval = getIntervalForHistogram(req.range.startDate, req.range.endDate);
        }
        if (req.dateOffset && !funcMeta.timezone) {
            funcMeta.timezone = req.dateOffset;
        }
        aggregation.funcMeta = funcMeta;
    }
    return aggregation;
}
