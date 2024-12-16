import React, {
  CSSProperties,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import ReactApexChart from "react-apexcharts";
import { useDispatch, useSelector } from "react-redux";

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
import { LoadingTableShimmer } from "../row/row";
import {
  addColorNestedBarResData,
  CHART_DATA_VALUE_TYPE,
  convertToMutableData,
} from ".";
import { computeDataBasedOnInterval, dateFormatter } from "../common";

interface HISTOGRAM_CHART_TYPE {
  style: CSSProperties;
  configKey: string;
}

// generic mapper function
export type HISTOGRAM_COL_DATA_DYNAMIC_MAPPER = (
  data: CHART_DATA_VALUE_TYPE[],
) => Promise<CHART_DATA_VALUE_TYPE[]> | CHART_DATA_VALUE_TYPE[];

export function HistogramChart({ configKey }: HISTOGRAM_CHART_TYPE) {
  const dispatch = useDispatch<ROOT_STORE_DISPATCH_TYPE>();
  const chartRef = useRef<HTMLElement | null>(null);

  const curChartDataConfig = useSelector(
    (state: ROOT_STORE_TYPE) => state.grid.config[configKey],
  );

  const { options, data, loading, fetchDataStatus, error } = curChartDataConfig;
  const isDateHistogram = options?.isDateHistogram;

  const [normalizedData, setNormalizedData] = useState<CHART_DATA_VALUE_TYPE[]>(
    [],
  );
  const colorMapping = [];

  const config = useSelector((state: ROOT_STORE_TYPE) => state.config);

  const mappings = useMemo(() => {
    const globalMapping = globalCommunicator.mappings;

    if (globalMapping && globalMapping[configKey]) {
      const curMappings = globalMapping[configKey];

      if (typeof curMappings === "function") {
        return globalMapping[configKey] as HISTOGRAM_COL_DATA_DYNAMIC_MAPPER;
      } else {
        return globalMapping[configKey] as MAPPING_ROW_DATA_TYPE;
      }
    }

    return null;
  }, [configKey]);

  const dateHistogramInterval = useRef<RegExpExecArray | null>(null);

  const fetchData = useCallback(async () => {
    if (data) {
      dispatch(
        setLoading({
          configKey,
          loading: true,
        }),
      );

      try {
        // for static mapping only one aggregation data (i.e. first aggregation) will be processed
        // for processing multiple aggregations use dynamic mapping function
        const { data: rawData } = data[0] as BAR_CHART_RESPONSE_DATA_TYPE;
        let mutableData = convertToMutableData(rawData);
        if (isDateHistogram) {
          const data = computeDataBasedOnInterval(
            config.query.dateRange.startDate,
            config.query.dateRange.endDate,
            mutableData,
            config.dateOffset,
          );
          mutableData = data.mutableData;
          dateHistogramInterval.current = data.dateHistogramInterval;
        }
        let transData: CHART_DATA_VALUE_TYPE[] = [];
        if (typeof mappings === "function") {
          transData = await mappings(mutableData);
        } else {
          if (mappings) {
            transData = addColorNestedBarResData(mutableData, mappings);
          } else {
            const firstLvlMapping = rawData.reduce((acc, cur) => {
              acc[cur.label] = {
                key: cur.label,
              };

              return acc;
            }, {} as GENERAL_MAPPING_DATA_TYPE);

            transData = addColorNestedBarResData(mutableData, firstLvlMapping);
          }
        }
        setNormalizedData(transData);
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

  useEffect(() => {
    // chart data needs to be fetched based on `fetchDataStatus` in case of line graph
    // if it is treated as a date histogram then dateOffset needs to be passed
    if (
      fetchDataStatus &&
      ((config.dateOffset && isDateHistogram) || !isDateHistogram)
    ) {
      dispatch(
        fetchCol({
          configKey,
        }),
      );
    }
  }, [fetchDataStatus, config.dateOffset]);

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
    const chartSeriesData: ApexAxisChartSeries = [];
    const valueLabelSet = new Set<string>();
    const xAxisLabelSet = new Set<string | number>();
    const dataPointsArray: number[] = [];

    for (let i = 0; i < normalizedData.length; ++i) {
      const curSeries = normalizedData[i];
      xAxisLabelSet.add(curSeries.label);
      // captures the second level value attribute in the normalizedData
      if (Array.isArray(curSeries.value)) {
        for (let j = 0; j < curSeries.value.length; ++j) {
          const curLabel = curSeries.value[j].label;
          if (typeof curLabel === "string") valueLabelSet.add(curLabel);
        }
      } else if (
        typeof curSeries.value === "number" ||
        curSeries.value === null
      ) {
        dataPointsArray.push(curSeries.value ?? 0);
      }
    }

    // add the labels from mapping function
    if (typeof mappings != "function") {
      for (const mapKey in mappings) valueLabelSet.add(mapKey);
    } else if (valueLabelSet.size === 0 && dataPointsArray.length) {
      chartSeriesData.push({
        name: normalizedData[0].mappedLabel,
        data: dataPointsArray,
      });
      colorMapping.push(normalizedData[0].color);
    }

    for (const label of valueLabelSet) {
      const serializedData: number[] = [];
      for (const curSeries of normalizedData) {
        let isValueAvailable = false;
        if (Array.isArray(curSeries.value)) {
          for (const curLabelData of curSeries.value) {
            if (
              curLabelData.label === label &&
              typeof curLabelData.value === "number"
            ) {
              isValueAvailable = true;
              serializedData.push(curLabelData.value);
            }
          }
        } else if (typeof curSeries.value === "number") {
          isValueAvailable = true;
          serializedData.push(curSeries.value);
        }
        if (!isValueAvailable) {
          serializedData.push(0);
        }
      }

      chartSeriesData.push({
        name:
          typeof mappings !== "function" && mappings?.[label]?.value
            ? mappings?.[label].value
            : label,
        data: serializedData,
      });

      if (typeof mappings !== "function" && mappings?.[label]?.color) {
        colorMapping.push(mappings[label].color);
      }
    }

    const chartOptions: ApexCharts.ApexOptions = {
      chart: {
        type: "line",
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
          format:
            config.options.dateSettings?.dateFormat ?? "yyyy-MM-dd HH:mm:ss",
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
      chartOptions.xaxis!.type = "datetime";
      if (chartOptions.tooltip?.x) {
        chartOptions.tooltip.x.formatter = function (value) {
          return dateFormatter(
            value,
            config.options.dateSettings?.dateFormat ?? "YYYY-MM-DD HH:mm:ss",
            dateHistogramInterval.current,
          );
        };
      }
    }

    return (
      <section className="basic-bar chart-wrapper pt-2">
        <ul className="flex items-center h-full">
          <li className="flex-grow h-full">
            <section className="chart h-full" ref={chartRef}>
              <ReactApexChart
                options={chartOptions}
                series={chartSeriesData}
                type="line"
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
      <section className="basic-donut chart-wrapper py-8 flex items-center justify-center">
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
