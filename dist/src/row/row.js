var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
// @ts-ignore
import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import "./row.css";
import { Column, } from "./column/column";
import { useInit } from "../hooks";
import { addCol, addData, addRow, addTab, initConfig, refetchAllRows, setDateOffset, } from "../reducer";
import { NetworkError, } from "../types";
import { globalCommunicator } from "../inter-module-communicator";
import { arrayToObject } from "../common";
import { colors } from "../theme";
function initializeColorsForMapping(mappings) {
    let autoColorIndex = 0;
    for (const key in mappings) {
        if (!mappings[key].color) {
            mappings[key].color = colors[autoColorIndex++];
        }
    }
    return mappings;
}
function Row({ id }) {
    const curRowColKeys = useSelector((state) => state.grid.rows[id].colsRef);
    return (React.createElement("section", { key: id, className: "row flex flex-wrap gap-6" }, curRowColKeys.map((colKey) => (React.createElement(Column, { key: colKey, colKey: colKey })))));
}
export function Rows({ input, env, host, query, options, dateOffset, }) {
    const dispatch = useDispatch();
    const [tokenError, setTokenError] = useState("");
    const [tokenLoading, setTokenLoading] = useState(true);
    const canInitDataFetch = useRef(false);
    useInit(() => __awaiter(this, void 0, void 0, function* () {
        let colCount = 0, tabsCount = 0, configCount = 0;
        for (let i = 0; i < input.length; ++i) {
            const curConf = input[i];
            if ("cols" in curConf) {
                const colsRef = [];
                for (const col of curConf.cols) {
                    const colKey = `col-${colCount++}`;
                    colsRef.push(colKey);
                    // column is of tab type
                    if ("tabs" in col) {
                        const colData = {
                            title: col.title,
                            tabs: [],
                            iconName: col.icon,
                            span: col.span,
                        };
                        const tabKeys = [];
                        for (const tab of col.tabs) {
                            const tabKey = `tab-${tabsCount++}`;
                            tabKeys.push(tabKey);
                            const curTabData = {
                                value: tab.value,
                                icon: tab.icon,
                                isActive: tab.isActive ? true : false,
                            };
                            const config = {
                                fetchDataStatus: true,
                                type: tab.type,
                                data: null,
                                aggregations: tab.aggr,
                                loading: {
                                    show: tab.isActive ? true : false,
                                },
                                error: "",
                            };
                            if (tab.options) {
                                config.options = tab.options;
                            }
                            const configKey = `config-${configCount++}`;
                            dispatch(addData({
                                config,
                                configKey,
                            }));
                            dispatch(addTab({
                                tabKey,
                                config: curTabData,
                                configKey,
                            }));
                            if (tab.mappings) {
                                if (typeof tab.mappings === "function") {
                                    globalCommunicator.mappings[configKey] = tab.mappings;
                                }
                                else {
                                    const curData = arrayToObject(tab.mappings, (item) => item.key);
                                    globalCommunicator.mappings[configKey] =
                                        initializeColorsForMapping(curData);
                                }
                            }
                            colData.tabs.push(curTabData);
                        }
                        dispatch(addCol({
                            colKey,
                            config: colData,
                            isTab: true,
                            tabKeys,
                        }));
                    }
                    // or the column is of flat level object
                    else {
                        // chart column
                        if ("title" in col) {
                            const colData = {
                                title: col.title,
                                iconName: col.icon,
                                span: col.span,
                            };
                            const configKey = `config-${configCount++}`;
                            const config = {
                                fetchDataStatus: true,
                                type: col.type,
                                data: null,
                                aggregations: col.aggr,
                                loading: {
                                    show: true,
                                },
                                error: "",
                            };
                            if (col.options) {
                                config.options = col.options;
                            }
                            dispatch(addData({
                                configKey,
                                config,
                            }));
                            dispatch(addCol({
                                colKey,
                                config: colData,
                                isTab: false,
                                configKey,
                            }));
                            if (col.mappings) {
                                if (typeof col.mappings === "function") {
                                    globalCommunicator.mappings[configKey] = col.mappings;
                                }
                                else {
                                    if (col.mappings) {
                                        const curColMapping = arrayToObject(col.mappings, (item) => item.key);
                                        globalCommunicator.mappings[configKey] =
                                            initializeColorsForMapping(curColMapping);
                                    }
                                }
                            }
                        }
                        // stat column
                        else {
                            const colData = {};
                            const configKey = `config-${configCount++}`;
                            const config = {
                                fetchDataStatus: true,
                                type: col.type,
                                aggregations: col.aggr,
                                data: null,
                                loading: {
                                    show: true,
                                },
                                error: "",
                            };
                            dispatch(addData({
                                config,
                                configKey,
                            }));
                            dispatch(addCol({
                                colKey,
                                config: colData,
                                isTab: false,
                                configKey,
                            }));
                            if (col.mappings) {
                                if (typeof col.mappings === "function") {
                                    globalCommunicator.mappings[configKey] = col.mappings;
                                }
                                else {
                                    const curColMapping = arrayToObject(col.mappings, (item) => item.key);
                                    globalCommunicator.mappings[configKey] =
                                        initializeColorsForMapping(curColMapping);
                                }
                            }
                        }
                    }
                }
                dispatch(addRow({
                    rowKey: `row-${i}`,
                    colsRef,
                }));
            }
        }
        try {
            if (!globalCommunicator.notifyAppLoaderStatus) {
                throw {
                    message: "Please provide function in notifyAppLoaderStatus prop",
                };
            }
            globalCommunicator.notifyAppLoaderStatus(true);
            if (globalCommunicator.getToken) {
                globalCommunicator.token = yield globalCommunicator.getToken();
                dispatch(initConfig({ env, host, query, options }));
                // after the token is fetched the Unified dashboard is properly
                // rendered in the application, so we can initiate API calls requests
                // to fetch the data for columns safely at this point
                canInitDataFetch.current = true;
            }
        }
        catch (e) {
            if (e instanceof NetworkError) {
                setTokenError(`Network error with status: ${e.statusCode}`);
            }
            else if (e instanceof Error) {
                setTokenError(`General error: ${e.message}`);
            }
            else {
                setTokenError("Unknown error occurred");
            }
            if (globalCommunicator.notifyAppLoaderStatus)
                globalCommunicator.notifyAppLoaderStatus(false);
        }
        setTokenLoading(false);
    }));
    useEffect(() => {
        if (canInitDataFetch.current) {
            dispatch(
            // TODO - fix the type in the reducer
            // @ts-ignore
            refetchAllRows({
                query,
            }));
        }
    }, [query]);
    useEffect(() => {
        if (dateOffset) {
            dispatch(setDateOffset({
                dateOffset,
            }));
        }
    }, [dateOffset]);
    // load the rows from the store
    const rows = useSelector((state) => state.grid.rowkeys);
    if (tokenLoading) {
        return React.createElement(LoadingTableShimmer, null);
    }
    if (tokenError) {
        return (React.createElement("section", { className: "token-error p-10 text-center" }, tokenError));
    }
    if (rows.length) {
        return (React.createElement(React.Fragment, null, rows.map((r) => {
            return React.createElement(Row, { key: r, id: r });
        })));
    }
    else {
        return (React.createElement("section", null, "No rows configured, please configure the rowData prop for the library"));
    }
}
export function LoadingTableShimmer({ needHeader = true, }) {
    return (React.createElement("section", { className: "animate-pulse h-full w-full" },
        needHeader && (React.createElement("section", { className: "header bg-gray-300 h-[10%] w-full" })),
        React.createElement("section", { className: `body bg-gray-200 ${needHeader ? "h-[90%]" : "h-full"} w-full` })));
}
