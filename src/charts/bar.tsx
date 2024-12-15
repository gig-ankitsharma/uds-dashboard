// @ts-ignore
import React, {
  CSSProperties,
  FC,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import ReactApexChart from "react-apexcharts";
import { createPortal } from "react-dom";

import "./bar.css";

import { LSQ_DASHBOARD_ROOT_ELEM_ID } from "../common";
import {
  BAR_CHART_RESPONSE_DATA_TYPE,
  fetchCol,
  ROOT_STORE_DISPATCH_TYPE,
  ROOT_STORE_TYPE,
  setError,
  setLoading,
} from "../reducer";
import { NetworkError } from "../types";
import {
  GENERAL_MAPPING_DATA_TYPE,
  globalCommunicator,
  MAPPING_ROW_DATA_TYPE,
} from "../inter-module-communicator";
import {
  addColorNestedBarResData,
  CHART_DATA_VALUE_TYPE,
  convertToMutableData,
} from ".";
import { useInit, useStateMemo } from "../hooks";
import { useDispatch, useSelector } from "react-redux";
import { LoadingTableShimmer } from "../row/row";
import { DynamicIconComponent } from "../icons";

interface TRANSFORMED_BAR_COL_DATA_TYPE {}

// generic mapper function
export type BAR_COL_DATA_DYNAMIC_MAPPER = (
  data: CHART_DATA_VALUE_TYPE[][],
) => Promise<CHART_DATA_VALUE_TYPE[]> | CHART_DATA_VALUE_TYPE[];

interface TOOLTIP_CONFIG_STATE_TYPE {
  show: boolean;
  seriesIndex: null | number;
}
const defaultTooltipState: TOOLTIP_CONFIG_STATE_TYPE = {
  show: false,
  seriesIndex: null,
};

interface BAR_CHART_PROP_TYPE {
  style: CSSProperties;
  configKey: string;
}

export function BarChart({ configKey }: BAR_CHART_PROP_TYPE) {
  const dispatch = useDispatch<ROOT_STORE_DISPATCH_TYPE>();
  const chartRef = useRef<HTMLElement | null>(null);

  const curChartDataConfig = useSelector(
    (state: ROOT_STORE_TYPE) => state.grid.config[configKey],
  );

  const { options, data, loading, fetchDataStatus, error } = curChartDataConfig;

  const [normalizedData, setNormalizedData] = useState<CHART_DATA_VALUE_TYPE[]>(
    [],
  );

  const [tooltipConfig, setTooltipConfig] = useStateMemo(
    defaultTooltipState,
    (prevState, curState) => {
      return prevState.seriesIndex !== curState.seriesIndex;
    },
  );

  const config = useSelector((state: ROOT_STORE_TYPE) => state.config);

  const mappings = useMemo(() => {
    const globalMapping = globalCommunicator.mappings;

    if (globalMapping && globalMapping[configKey]) {
      const curMappings = globalMapping[configKey];

      if (typeof curMappings === "function") {
        return globalMapping[configKey] as BAR_COL_DATA_DYNAMIC_MAPPER;
      } else {
        return globalMapping[configKey] as MAPPING_ROW_DATA_TYPE;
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

  const fetchData = useCallback(async () => {
    if (data) {
      dispatch(
        setLoading({
          configKey,
          loading: true,
        }),
      );

      try {
        const mutableData: CHART_DATA_VALUE_TYPE[][] = [];
        for (let i = 0; i < data.length; i++) {
          const rawData = data[i] as BAR_CHART_RESPONSE_DATA_TYPE;
          const curMutableData = convertToMutableData(rawData.data);
          mutableData.push(curMutableData);
        }

        // for static mapping only one aggregation data (i.e. first aggregation) will be processed
        // for processing multiple aggregations use dynamic mapping function
        if (typeof mappings === "function") {
          const correctedTypeMapFunc = mappings as BAR_COL_DATA_DYNAMIC_MAPPER;
          const transData = await correctedTypeMapFunc(mutableData);
          setNormalizedData(transData);
        } else {
          if (mappings) {
            const transData: CHART_DATA_VALUE_TYPE[] = addColorNestedBarResData(
              mutableData[0],
              mappings,
            );

            setNormalizedData(transData);
          } else {
            const firstLvlMapping = mutableData[0].reduce((acc, cur) => {
              acc[cur.label] = {
                key: cur.label as string,
              };

              return acc;
            }, {} as GENERAL_MAPPING_DATA_TYPE);

            const transData: CHART_DATA_VALUE_TYPE[] = addColorNestedBarResData(
              mutableData[0],
              firstLvlMapping,
            );

            setNormalizedData(transData);
          }
        }
      } catch (e) {
        if (e instanceof NetworkError) {
          dispatch(
            setError({
              configKey,
              errMsg: `Network error with status: ${e.statusCode}`,
            }),
          );
        } else if (e instanceof Error) {
          dispatch(
            setError({
              configKey,
              errMsg: `General error: ${e.message}`,
            }),
          );
        } else {
          dispatch(
            setError({
              configKey,
              errMsg: "Unknown error occurred",
            }),
          );
        }
      }

      dispatch(
        setLoading({
          configKey,
          loading: false,
        }),
      );
    }
  }, [data]);

  useEffect(() => {
    fetchData();
  }, [data]);

  // usually fetchDataStatus is set true only once
  // i.e. when the app is loaded in the browser for
  // the first time
  useEffect(() => {
    if (fetchDataStatus) {
      dispatch(
        fetchCol({
          configKey,
        }),
      );
    }
  }, [fetchDataStatus]);

  useInit(() => {
    const onScroll = (event: Event) => {
      setTooltipConfig({ ...defaultTooltipState });
    };
    window.addEventListener("scroll", onScroll);
  });

  if (loading.show) {
    return (
      <section className="chart-wrapper">
        <LoadingTableShimmer />
      </section>
    );
  }

  if (error) {
    return (
      <section className="chart-wrapper">
        <p>{error}</p>
      </section>
    );
  }

  if (normalizedData.length) {
    const valueLabelSet = new Set<string>();
    const xAxisLabelSet = new Set<string>();
    for (let i = 0; i < normalizedData.length; ++i) {
      const curSeries = normalizedData[i];

      if (curSeries.mappedLabel) {
        xAxisLabelSet.add(curSeries.mappedLabel as string);
      } else {
        xAxisLabelSet.add(curSeries.label as string);
      }

      // captures the second level value attribute in the normalizedData
      if (Array.isArray(curSeries.value)) {
        for (let j = 0; j < curSeries.value.length; ++j) {
          let curLabel = curSeries.value[j].label;

          if (curSeries.value[j].mappedLabel) {
            curLabel = curSeries.value[j].mappedLabel as string;
          }

          if (typeof curLabel === "string") valueLabelSet.add(curLabel);
        }
      }
    }

    const chartSeriesData: ApexAxisChartSeries = [];
    for (const label of valueLabelSet) {
      const serializedData: number[] = [];
      for (const curSeries of normalizedData) {
        if (Array.isArray(curSeries.value)) {
          for (const curLabelData of curSeries.value) {
            if (
              curLabelData.label === label &&
              typeof curLabelData.value === "number"
            ) {
              serializedData.push(curLabelData.value);
            }
          }
        }
      }

      chartSeriesData.push({
        name: label,
        data: serializedData,
      });
    }

    const chartOptions: ApexCharts.ApexOptions = {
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
            if (chartRef.current) {
              const tspans = chartRef.current.querySelectorAll(
                ".apexcharts-xaxis .apexcharts-xaxis-texts-g text tspan",
              );

              const MAX_LENGTH = 10;

              if (tspans && tspans.length) {
                for (let i = 0; i < tspans.length; i++) {
                  const tspan = tspans[i];
                  if (tspan.textContent) {
                    if (tspan.textContent?.length > MAX_LENGTH) {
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
        offsetY: 5,
        style: {
          fontSize: "12px",
          colors: ["#fff"],
        },
      },
      stroke: {
        show: true,
        width: 2,
        colors: ["#fff"],
      },
      xaxis: {
        categories: [...xAxisLabelSet],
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
          const { seriesIndex, dataPointIndex } = props;
          const curSeriesVal = normalizedData[dataPointIndex]?.value ?? [];

          if (Array.isArray(curSeriesVal)) {
            if (curSeriesVal && curSeriesVal[seriesIndex]) {
              return curSeriesVal[seriesIndex].color;
            }
          }

          return "#000000";
        },
      ],
    };

    return (
      <section className="basic-bar chart-wrapper py-2">
        <ul className="flex items-center h-full">
          <li className="flex-grow h-full">
            <section className="chart h-full" ref={chartRef}>
              <ReactApexChart
                options={chartOptions}
                series={chartSeriesData}
                type="bar"
                height={"100%"}
                width={"100%"}
              />
            </section>
          </li>
        </ul>
      </section>
    );
  } else {
    return (
      <section className="basic-bar chart-wrapper py-8 flex items-center justify-center">
        <ul>
          {/* <li className="flex justify-center">
            <DynamicIconComponent
              iconName={config.options.noDataIcon}
              iconSize={"200px"}
            />
          </li> */}
          <li className="text-center">
            <b className="font-medium">No Data to Display</b>
          </li>
        </ul>
      </section>
    );
  }
}
