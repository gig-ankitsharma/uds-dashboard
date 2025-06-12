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
import React, { useCallback, useEffect, useMemo, useRef, useState, } from "react";
import ReactApexChart from "react-apexcharts";
import "./bar.css";
import { fetchCol, setError, setLoading, } from "../reducer";
import { NetworkError } from "../types";
import { globalCommunicator, } from "../inter-module-communicator";
import { addColorNestedBarResData, convertToMutableData, getColor, } from ".";
import { useInit, useStateMemo } from "../hooks";
import { useDispatch, useSelector } from "react-redux";
import { LoadingTableShimmer } from "../row/row";
const defaultTooltipState = {
    show: false,
    seriesIndex: null,
};
export function BarChart({ configKey }) {
    const dispatch = useDispatch();
    const chartRef = useRef(null);
    const curChartDataConfig = useSelector((state) => state.grid.config[configKey]);
    const { options, data, loading, fetchDataStatus, error } = curChartDataConfig;
    const [normalizedData, setNormalizedData] = useState([]);
    const [tooltipConfig, setTooltipConfig] = useStateMemo(defaultTooltipState, (prevState, curState) => {
        return prevState.seriesIndex !== curState.seriesIndex;
    });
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
    }, []);
    const withinPopupTooltipWrapper = useMemo(() => {
        const container = document.createElement("section");
        container.classList.add("within-popup-tooltip-portal-wrapper");
        const tooltipTail = document.createElement("section");
        tooltipTail.classList.add("tooltip-tail");
        container.append(tooltipTail);
        return container;
    }, []);
    const fetchData = useCallback(() => __awaiter(this, void 0, void 0, function* () {
        if (data) {
            dispatch(setLoading({
                configKey,
                loading: true,
            }));
            try {
                const mutableData = [];
                for (let i = 0; i < data.length; i++) {
                    const rawData = data[i];
                    const curMutableData = convertToMutableData(rawData.data);
                    mutableData.push(curMutableData);
                }
                // for static mapping only one aggregation data (i.e. first aggregation) will be processed
                // for processing multiple aggregations use dynamic mapping function
                if (typeof mappings === "function") {
                    const correctedTypeMapFunc = mappings;
                    const transData = yield correctedTypeMapFunc(mutableData);
                    setNormalizedData(transData);
                }
                else {
                    if (mappings) {
                        const transData = addColorNestedBarResData(mutableData[0], mappings);
                        setNormalizedData(transData);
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
                        const transData = addColorNestedBarResData(mutableData[0], firstLvlMapping);
                        setNormalizedData(transData);
                    }
                }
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
    // usually fetchDataStatus is set true only once
    // i.e. when the app is loaded in the browser for
    // the first time
    useEffect(() => {
        if (fetchDataStatus) {
            dispatch(
            // @ts-ignore
            fetchCol({
                configKey,
            }));
        }
    }, [fetchDataStatus]);
    useInit(() => {
        const onScroll = (event) => {
            setTooltipConfig(Object.assign({}, defaultTooltipState));
        };
        window.addEventListener("scroll", onScroll);
    });
    if (loading.show) {
        return (React.createElement("section", { className: "chart-wrapper" },
            React.createElement(LoadingTableShimmer, null)));
    }
    if (error) {
        return (React.createElement("section", { className: "chart-wrapper" },
            React.createElement("p", null, error)));
    }
    if (normalizedData.length) {
        // a bar chart expects the data as
        // [
        //    {
        //        label: "root label 1",
        //        value: [{label: "l1", value: 11} , {label: "l2", value: 12}. ... and so on]
        //    },
        //    {
        //        label: "root label 2",
        //        value: [{label: "l1", value: 21} , {label: "l3", value: 23}. ... and so on]
        //    },
        // ]
        // now valueLabelSet should have [l1, l2, l3]
        // we need a set because to find all the unique labels in value attribute
        // below loops sets the data for valueLabelSet
        const valueLabelSet = new Set();
        const xAxisLabelSet = [];
        for (let i = 0; i < normalizedData.length; ++i) {
            const curSeries = normalizedData[i];
            if (curSeries.mappedLabel) {
                xAxisLabelSet.push(curSeries.mappedLabel);
            }
            else {
                xAxisLabelSet.push(curSeries.label);
            }
            // captures the second level value attribute in the normalizedData
            if (Array.isArray(curSeries.value)) {
                for (let j = 0; j < curSeries.value.length; ++j) {
                    let curLabel = curSeries.value[j].label;
                    if (curSeries.value[j].mappedLabel) {
                        curLabel = curSeries.value[j].mappedLabel;
                    }
                    if (typeof curLabel === "string")
                        valueLabelSet.add(curLabel);
                }
            }
        }
        // form data as follows in the variable `chartSeriesData`
        // [
        //    {label: "error", data: [11, 0, 13]},
        //    {label: "success", data: [0, 4, 20]},
        //    ...
        // ]
        const chartSeriesData = [];
        const legendsColorsMap = new Map();
        let colorIndex = 0;
        for (const label of valueLabelSet) {
            const serializedData = [];
            let labelColor = "";
            // step 1 - first loop over all the primary labels
            for (let i = 0; i < normalizedData.length; ++i) {
                const curSeries = normalizedData[i];
                if (Array.isArray(curSeries.value)) {
                    // step 2 - loop over all the secondary labels
                    // once we have the `valueLabelSet` ready we need to serialize the label values
                    // example `valueLabelSet` is have [l1, l2, l3]
                    // but we have
                    // {
                    //    label: "root label 1",
                    //    value: [{label: "l1", value: 11} , {label: "l3", value: 13}]
                    // },
                    // then the serialized data should be [11, 0, 13]
                    // i.e. for the mising values for all the labels in `valueLabelSet` add 0
                    for (const curLabelData of curSeries.value) {
                        if ((curLabelData.label === label ||
                            curLabelData.mappedLabel === label) &&
                            typeof curLabelData.value === "number") {
                            serializedData.push(curLabelData.value);
                            if (curLabelData.color) {
                                labelColor = curLabelData.color;
                            }
                            else {
                                labelColor = getColor(colorIndex++);
                            }
                            break;
                        }
                    }
                }
            }
            legendsColorsMap.set(label, labelColor);
            chartSeriesData.push({
                name: label,
                data: serializedData,
            });
        }
        // it is expected that the values in the data are all sorted
        // based on the `localeCompare`
        // as chartSeriesData -> serializedData array is also sorted
        const nomralizedLegendColors = [];
        for (const kv of legendsColorsMap) {
            nomralizedLegendColors.push(kv);
        }
        nomralizedLegendColors.sort((a, b) => a[0].localeCompare(b[0]));
        const chartOptions = {
            chart: {
                type: "bar",
                toolbar: {
                    show: false,
                },
                zoom: {
                    enabled: false,
                },
                events: {
                    updated: (chart, options) => {
                        var _a;
                        if (chartRef.current) {
                            const tspans = chartRef.current.querySelectorAll(".apexcharts-xaxis .apexcharts-xaxis-texts-g text tspan");
                            const MAX_LENGTH = 10;
                            if (tspans && tspans.length) {
                                for (let i = 0; i < tspans.length; i++) {
                                    const tspan = tspans[i];
                                    if (tspan.textContent) {
                                        if (((_a = tspan.textContent) === null || _a === void 0 ? void 0 : _a.length) > MAX_LENGTH) {
                                            tspan.textContent = tspan.textContent.slice(0, 10);
                                            tspan.textContent += "...";
                                        }
                                    }
                                }
                            }
                        }
                    },
                },
            },
            plotOptions: {
                bar: {
                    horizontal: false,
                    dataLabels: {
                        position: "top",
                    },
                },
            },
            dataLabels: {
                enabled: true,
                offsetX: 0,
                offsetY: -20,
                style: {
                    fontSize: "12px",
                    colors: ["#000000"],
                    fontWeight: 600,
                },
            },
            stroke: {
                width: 0,
                colors: ["#fff"],
            },
            xaxis: {
                categories: [...xAxisLabelSet],
            },
            legend: {
                markers: {
                    fillColors: nomralizedLegendColors.map((c) => c[1]),
                },
            },
            yaxis: [
                {
                    axisTicks: {
                        show: true,
                    },
                    axisBorder: {
                        show: true,
                        color: "#929292",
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
            colors: [
                // @ts-ignore
                function (props) {
                    var _a, _b;
                    const { seriesIndex, dataPointIndex } = props;
                    const curSeriesVal = (_b = (_a = normalizedData[dataPointIndex]) === null || _a === void 0 ? void 0 : _a.value) !== null && _b !== void 0 ? _b : [];
                    if (Array.isArray(curSeriesVal)) {
                        if (curSeriesVal && curSeriesVal[seriesIndex]) {
                            return curSeriesVal[seriesIndex].color;
                        }
                    }
                    return "#000000";
                },
            ],
        };
        if (options === null || options === void 0 ? void 0 : options.isHorizontalBar) {
            chartOptions.chart = Object.assign(Object.assign({}, chartOptions.chart), { stacked: true });
            chartOptions.plotOptions = {
                bar: {
                    horizontal: true,
                    dataLabels: {
                        total: {
                            enabled: true,
                            offsetX: 2,
                            offsetY: 1,
                            style: {
                                fontSize: "12px",
                                fontWeight: 600,
                            },
                        },
                    },
                },
            };
            chartOptions.dataLabels = {
                enabled: true,
                offsetX: 0,
                offsetY: 1,
                style: {
                    fontSize: "11px",
                    colors: ["#fff"],
                },
            };
            chartOptions.stroke = {
                width: 0,
                colors: ["#fff"],
            };
            chartOptions.yaxis = {
                title: {
                    text: undefined,
                },
            };
            chartOptions.fill = {
                opacity: 1,
            };
            chartOptions.legend = {
                position: "bottom",
                horizontalAlign: "center",
                offsetX: 40,
            };
        }
        return (React.createElement("section", { className: "basic-bar chart-wrapper py-2" },
            React.createElement("ul", { className: "flex items-center h-full" },
                React.createElement("li", { className: "flex-grow h-full" },
                    React.createElement("section", { className: "chart h-full", ref: chartRef },
                        React.createElement(ReactApexChart, { options: chartOptions, series: chartSeriesData, type: "bar", height: "100%", width: "100%" }))))));
    }
    else {
        return (React.createElement("section", { className: "basic-bar chart-wrapper py-8 flex items-center justify-center" },
            React.createElement("ul", null,
                React.createElement("li", { className: "text-center" },
                    React.createElement("b", { className: "font-medium" }, "No Data to Display")))));
    }
}
