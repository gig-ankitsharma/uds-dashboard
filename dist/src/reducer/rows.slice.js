var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { apiHandler, } from "../data-fetch-layer";
import { globalCommunicator } from "../inter-module-communicator";
export const fetchCol = createAsyncThunk("rows/fetchCol", (req_1, _a) => __awaiter(void 0, [req_1, _a], void 0, function* (req, { getState }) {
    const globalState = getState();
    const { host, query, dateOffset } = globalState.config;
    const { aggregations } = globalState.grid.config[req.configKey];
    const normalizedApiReqPayload = {
        globalFilters: query.filters,
        aggregations,
        range: query.dateRange,
    };
    return yield apiHandler.GET(Object.assign(Object.assign({}, normalizedApiReqPayload), { host,
        dateOffset }));
}));
export const switchTab = createAsyncThunk("rows/switchTab", (req_1, _a) => __awaiter(void 0, [req_1, _a], void 0, function* (req, { getState }) {
    const globalState = getState();
    const { host, query, dateOffset } = globalState.config;
    const configKey = globalState.grid.tabs[req.activeTabKey].configKey;
    const { aggregations } = globalState.grid.config[configKey];
    if (globalCommunicator.notifyAppLoaderStatus)
        globalCommunicator.notifyAppLoaderStatus(true);
    const normalizedApiReqPayload = {
        globalFilters: query.filters,
        aggregations,
        range: query.dateRange,
    };
    const res = yield apiHandler.GET(Object.assign(Object.assign({}, normalizedApiReqPayload), { host,
        dateOffset }));
    return res;
}));
const isBarChartResType = (data) => {
    if ("label" in data && typeof data.label === "string") {
        if ("value" in data) {
            if (typeof data.value === "string" ||
                typeof data.value === "number" ||
                typeof data.value === "object") {
                return true;
            }
        }
    }
    return false;
};
const isTabularChartResType = (data) => {
    // check for [key: string]: string | number;
    for (const key in data) {
        if (typeof data[key] !== "string" && typeof data[key] !== "number") {
            return false;
        }
    }
    // check for value: string | number;
    if ("value" in data &&
        (typeof data.value === "string" || typeof data.value === "number")) {
        return true;
    }
    return false;
};
export const isTabularChartResArrayType = (res) => {
    for (let i = 0; i < res.length; i++) {
        const { data } = res[i];
        if (data) {
            for (let j = 0; j < data.length; j++) {
                const curData = data[j];
                if (!isTabularChartResType(curData)) {
                    return false;
                }
            }
        }
        else {
            return false;
        }
    }
    return true;
};
const initialState = {
    rowkeys: [],
    rows: {},
    colKeys: [],
    cols: {},
    tabsKeys: [],
    tabs: {},
    configKeys: [],
    config: {},
};
export const gridSlice = createSlice({
    name: "rows",
    initialState,
    reducers: {
        addRow: (state, action) => {
            const { rowKey, colsRef } = action.payload;
            state.rows[rowKey] = {
                colsRef: colsRef,
            };
            if (state.rowkeys.length > 0) {
                const { rowkeys } = state;
                for (let i = 0; i < rowkeys.length; i++) {
                    const key = rowkeys[i];
                    if (key === rowKey) {
                        return;
                    }
                }
            }
            state.rowkeys.push(rowKey);
        },
        addCol: (state, action) => {
            const { colKey, config, isTab, configKey, tabKeys } = action.payload;
            state.cols[colKey] = {
                config,
            };
            if (isTab) {
                state.cols[colKey].tabKeys = tabKeys;
            }
            else {
                state.cols[colKey].configKey = configKey;
            }
            if (state.colKeys.length > 0) {
                const { colKeys } = state;
                for (let i = 0; i < colKeys.length; i++) {
                    const key = colKeys[i];
                    if (key === colKey) {
                        return;
                    }
                }
            }
            state.colKeys.push(colKey);
        },
        addTab: (state, action) => {
            const { tabKey, config, configKey } = action.payload;
            state.tabs[tabKey] = {
                config,
                configKey,
            };
            if (state.tabsKeys.length > 0) {
                const { tabsKeys } = state;
                for (let i = 0; i < tabsKeys.length; i++) {
                    const key = tabsKeys[i];
                    if (key === tabKey) {
                        return;
                    }
                }
            }
            state.tabsKeys.push(tabKey);
        },
        addData: (state, action) => {
            const { configKey, config } = action.payload;
            state.config[configKey] = config;
            if (state.configKeys.length > 0) {
                const { configKeys } = state;
                for (let i = 0; i < configKeys.length; i++) {
                    const key = configKeys[i];
                    if (key === configKey) {
                        return;
                    }
                }
            }
            state.configKeys.push(configKey);
        },
        setLoading: (state, action) => {
            const { configKey, loading } = action.payload;
            state.config[configKey].loading = Object.assign(Object.assign({}, state.config[configKey].loading), { show: loading });
        },
        setError: (state, action) => {
            const { configKey, errMsg } = action.payload;
            state.config[configKey].error = errMsg;
        },
    },
    extraReducers: (builder) => {
        builder
            // fetchCol - START
            .addCase(fetchCol.pending, (state, action) => {
            const key = action.meta.arg.configKey;
            state.config[key].loading = Object.assign(Object.assign({}, state.config[key].loading), { show: true });
            state.config[key].data = null;
            state.config[key].error = "";
        })
            .addCase(fetchCol.fulfilled, (state, action) => {
            const key = action.meta.arg.configKey;
            state.config[key].loading = Object.assign(Object.assign({}, state.config[key].loading), { show: false });
            // TODO: check why there is incopatibility
            // @ts-ignore
            state.config[key].data = action.payload;
            state.config[key].fetchDataStatus = false;
        })
            .addCase(fetchCol.rejected, (state, action) => {
            const error = action.error.message;
            const key = action.meta.arg.configKey;
            state.config[key].loading = Object.assign(Object.assign({}, state.config[key].loading), { show: false });
            state.config[key].error =
                error || "Something went wrong, Please try again";
            state.config[key].fetchDataStatus = false;
        })
            // fetchCol - END
            // switchTab - START
            .addCase(switchTab.pending, (state, action) => {
            const { curTabKeys, activeTabKey } = action.meta.arg;
            // set all to loading and set all active property to false
            // and reset the error
            // so that the tab switch button will be disabled
            for (const index in curTabKeys) {
                const key = curTabKeys[index];
                state.tabs[key].config.isActive = false;
                const configKey = state.tabs[key].configKey;
                state.config[configKey].loading = Object.assign(Object.assign({}, state.config[configKey].loading), { show: true });
                state.config[configKey].data = null;
                state.config[configKey].error = "";
            }
        })
            .addCase(switchTab.fulfilled, (state, action) => {
            const { curTabKeys, activeTabKey } = action.meta.arg;
            for (const index in curTabKeys) {
                const key = curTabKeys[index];
                const configKey = state.tabs[key].configKey;
                state.config[configKey].loading = Object.assign(Object.assign({}, state.config[configKey].loading), { show: false });
            }
            const activeConfigKey = state.tabs[activeTabKey].configKey;
            // TODO: check why there is incopatibility
            // @ts-ignore
            state.config[activeConfigKey].data = action.payload;
            state.tabs[activeTabKey].config.isActive = true;
        })
            .addCase(switchTab.rejected, (state, action) => {
            const { curTabKeys, activeTabKey } = action.meta.arg;
            for (const index in curTabKeys) {
                const key = curTabKeys[index];
                const configKey = state.tabs[key].configKey;
                state.config[configKey].loading = Object.assign(Object.assign({}, state.config[configKey].loading), { show: false });
            }
            const activeConfigKey = state.tabs[activeTabKey].configKey;
            const error = action.error.message;
            state.config[activeConfigKey].error =
                error || "Something went wrong, Please try again";
            state.tabs[activeTabKey].config.isActive = true;
        });
        // switchTab - END
    },
});
// Action creators are generated for each case reducer function
export const { addRow, addCol, addTab, addData, setLoading, setError } = gridSlice.actions;
export const gridReducer = gridSlice.reducer;
