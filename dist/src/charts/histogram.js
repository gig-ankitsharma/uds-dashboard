var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import React, { useCallback, useEffect, useMemo, useRef, useState, } from "react";
import ReactApexChart from "react-apexcharts";
import { useDispatch, useSelector } from "react-redux";
import { fetchCol, setError, setLoading, } from "../reducer";
import { NetworkError } from "../types";
import { globalCommunicator, } from "../inter-module-communicator";
import { LoadingTableShimmer } from "../row/row";
import { addColorNestedBarResData, convertToMutableData, } from ".";
import { computeDataBasedOnInterval, dateFormatter } from "../common";
export function HistogramChart({ configKey }) {
    var _a, _b, _c, _d, _e, _f;
    const dispatch = useDispatch();
    const curChartDataConfig = useSelector((state) => state.grid.config[configKey]);
    const { options, data, loading, fetchDataStatus, error } = curChartDataConfig;
    const isDateHistogram = options === null || options === void 0 ? void 0 : options.isDateHistogram;
    const [normalizedData, setNormalizedData] = useState([]);
    const colorMapping = [];
    const config = useSelector((state) => state.config);
    const mappings = useMemo(() => {
        const globalMapping = globalCommunicator.mappings;
        if (globalMapping && globalMapping[configKey]) {
            const curMappings = globalMapping[configKey];
            if (typeof curMappings === "function") {
                return globalMapping[configKey];
            }
            else {
                return globalMapping[configKey];
            }
        }
        return null;
    }, [configKey]);
    const dateHistogramInterval = useRef(null);
    const fetchData = useCallback(() => __awaiter(this, void 0, void 0, function* () {
        if (data) {
            dispatch(setLoading({
                configKey,
                loading: true,
            }));
            try {
                // for static mapping only one aggregation data (i.e. first aggregation) will be processed
                // for processing multiple aggregations use dynamic mapping function
                const mutableData = [];
                for (let i = 0; i < data.length; i++) {
                    const rawData = data[i];
                    let curMutableData = convertToMutableData(rawData.data);
                    if (isDateHistogram) {
                        const data = computeDataBasedOnInterval(config.query.dateRange.startDate, config.query.dateRange.endDate, curMutableData, config.dateOffset);
                        curMutableData = data.mutableData;
                        dateHistogramInterval.current = data.dateHistogramInterval;
                    }
                    mutableData.push(curMutableData);
                }
                let transData = [];
                if (typeof mappings === "function") {
                    const correctedTypeMapFunc = mappings;
                    transData = yield correctedTypeMapFunc(mutableData);
                }
                else {
                    if (mappings) {
                        transData = addColorNestedBarResData(mutableData[0], mappings);
                    }
                    else {
                        const firstLvlMapping = mutableData[0].reduce((acc, cur) => {
                            acc[cur.label] = {
                                key: typeof cur.label === "number"
                                    ? cur.label.toString()
                                    : cur.label,
                            };
                            return acc;
                        }, {});
                        transData = addColorNestedBarResData(mutableData[0], firstLvlMapping);
                    }
                }
                setNormalizedData(transData);
            }
            catch (e) {
                if (e instanceof NetworkError) {
                    dispatch(setError({
                        configKey,
                        errMsg: `Network error with status: ${e.statusCode}`,
                    }));
                }
                else if (e instanceof Error) {
                    dispatch(setError({
                        configKey,
                        errMsg: `General error: ${e.message}`,
                    }));
                }
                else {
                    dispatch(setError({
                        configKey,
                        errMsg: "Unknown error occurred",
                    }));
                }
            }
            dispatch(setLoading({
                configKey,
                loading: false,
            }));
        }
    }), [data]);
    useEffect(() => {
        fetchData();
    }, [data]);
    useEffect(() => {
        // chart data needs to be fetched based on `fetchDataStatus` in case of line graph
        // if it is treated as a date histogram then dateOffset needs to be passed
        if (fetchDataStatus &&
            ((config.dateOffset && isDateHistogram) || !isDateHistogram)) {
            dispatch(
            // TODO - fix the type in the reducer
            // @ts-ignore
            fetchCol({
                configKey,
            }));
        }
    }, [fetchDataStatus, config.dateOffset]);
    if (loading.show) {
        return (React.createElement("section", { className: "chart-wrapper" },
            React.createElement(LoadingTableShimmer, null)));
    }
    if (error) {
        return (React.createElement("section", { className: "chart-wrapper" },
            React.createElement("p", null, error)));
    }
    if (normalizedData.length) {
        const chartSeriesData = [];
        const valueLabelSet = new Set();
        const xAxisLabelSet = new Set();
        const dataPointsArray = [];
        for (let i = 0; i < normalizedData.length; ++i) {
            const curSeries = normalizedData[i];
            xAxisLabelSet.add(curSeries.label);
            // captures the second level value attribute in the normalizedData
            if (Array.isArray(curSeries.value)) {
                for (let j = 0; j < curSeries.value.length; ++j) {
                    const curLabel = curSeries.value[j].label;
                    if (typeof curLabel === "string")
                        valueLabelSet.add(curLabel);
                }
            }
            else if (typeof curSeries.value === "number" ||
                curSeries.value === null) {
                dataPointsArray.push((_a = curSeries.value) !== null && _a !== void 0 ? _a : 0);
            }
        }
        // add the labels from mapping function
        if (typeof mappings != "function") {
            for (const mapKey in mappings)
                valueLabelSet.add(mapKey);
        }
        else if (valueLabelSet.size === 0 && dataPointsArray.length) {
            chartSeriesData.push({
                name: normalizedData[0].mappedLabel,
                data: dataPointsArray,
            });
            colorMapping.push(normalizedData[0].color);
        }
        for (const label of valueLabelSet) {
            const serializedData = [];
            for (const curSeries of normalizedData) {
                let isValueAvailable = false;
                if (Array.isArray(curSeries.value)) {
                    for (const curLabelData of curSeries.value) {
                        if (curLabelData.label === label &&
                            typeof curLabelData.value === "number") {
                            isValueAvailable = true;
                            serializedData.push(curLabelData.value);
                        }
                    }
                }
                else if (typeof curSeries.value === "number") {
                    isValueAvailable = true;
                    serializedData.push(curSeries.value);
                }
                if (!isValueAvailable) {
                    serializedData.push(0);
                }
            }
            chartSeriesData.push({
                name: typeof mappings !== "function" && ((_b = mappings === null || mappings === void 0 ? void 0 : mappings[label]) === null || _b === void 0 ? void 0 : _b.value)
                    ? mappings === null || mappings === void 0 ? void 0 : mappings[label].value
                    : label,
                data: serializedData,
            });
            if (typeof mappings !== "function" && ((_c = mappings === null || mappings === void 0 ? void 0 : mappings[label]) === null || _c === void 0 ? void 0 : _c.color)) {
                colorMapping.push(mappings[label].color);
            }
        }
        const chartOptions = {
            chart: {
                type: "line",
                toolbar: {
                    show: false,
                },
                zoom: {
                    enabled: false,
                },
            },
            xaxis: {
                categories: [...xAxisLabelSet],
                axisBorder: {
                    show: false,
                },
                axisTicks: {
                    show: false,
                },
                labels: {
                    datetimeUTC: true,
                },
            },
            tooltip: {
                x: {
                    format: (_e = (_d = config.options.dateSettings) === null || _d === void 0 ? void 0 : _d.dateFormat) !== null && _e !== void 0 ? _e : "yyyy-MM-dd HH:mm:ss",
                },
            },
            yaxis: [
                {
                    axisBorder: {
                        show: false,
                    },
                    axisTicks: {
                        show: false,
                    },
                    labels: {
                        style: {
                            colors: "#929292",
                        },
                    },
                    tooltip: {
                        enabled: false,
                    },
                },
            ],
            stroke: {
                width: 2,
                curve: "smooth",
            },
            markers: {
                size: 4,
            },
            colors: colorMapping,
            grid: {
                xaxis: {
                    lines: {
                        show: true,
                    },
                },
                yaxis: {
                    lines: {
                        show: true,
                    },
                },
                strokeDashArray: 3,
            },
        };
        if (isDateHistogram) {
            chartOptions.xaxis.type = "datetime";
            if ((_f = chartOptions.tooltip) === null || _f === void 0 ? void 0 : _f.x) {
                chartOptions.tooltip.x.formatter = function (value) {
                    var _a, _b;
                    return dateFormatter(value, (_b = (_a = config.options.dateSettings) === null || _a === void 0 ? void 0 : _a.dateFormat) !== null && _b !== void 0 ? _b : "YYYY-MM-DD HH:mm:ss", dateHistogramInterval.current);
                };
            }
        }
        return (React.createElement("section", { className: "basic-bar chart-wrapper pt-2" },
            React.createElement("ul", { className: "flex items-center h-full" },
                React.createElement("li", { className: "flex-grow h-full" },
                    React.createElement("section", { className: "chart h-full" },
                        React.createElement(ReactApexChart, { options: chartOptions, series: chartSeriesData, type: "line", height: "100%", width: "100%" }))))));
    }
    else {
        return (React.createElement("section", { className: "basic-donut chart-wrapper py-8 flex items-center justify-center" },
            React.createElement("ul", null,
                React.createElement("li", { className: "text-center" },
                    React.createElement("b", { className: "font-medium" }, "No Data to Display")))));
    }
}
