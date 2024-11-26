// @ts-ignore
import React, { CSSProperties, useState } from "react";
import ReactApexChart from "react-apexcharts";

import {
  BAR_CHART_RESPONSE_DATA_TYPE,
  ROOT_STORE_TYPE,
  TABULAR_CHART_RESPONSE_DATA_TYPE,
} from "../reducer";
import {
  CHART_OPTIONS_TYPE,
  DYNAMIC_FIELD_MAPPER_FUNCTION_TYPE,
  NetworkError,
} from "../types";
import {
  GENERAL_MAPPING_DATA_TYPE,
  MAPPING_ROW_DATA_TYPE,
} from "../inter-module-communicator";
import { useInit, useStateMemo } from "../hooks";
import { LoadingTableShimmer } from "../row/row";
import { DynamicIconComponent } from "../icons";
import {
  addColorNestedBarResData,
  CHART_DATA_VALUE_TYPE,
  convertToMutableData,
} from ".";
import { useSelector } from "react-redux";

interface HISTOGRAM_INPUT_DATA_TYPE extends CHART_OPTIONS_TYPE {
  data: TABULAR_CHART_RESPONSE_DATA_TYPE[] | BAR_CHART_RESPONSE_DATA_TYPE[];
  mappings?: MAPPING_ROW_DATA_TYPE | DYNAMIC_FIELD_MAPPER_FUNCTION_TYPE;
}

interface HISTOGRAM_CHART_TYPE {
  style: CSSProperties;
  input: HISTOGRAM_INPUT_DATA_TYPE;
}

export function HistogramChart({ input }: HISTOGRAM_CHART_TYPE) {
  const { data, options, mappings } = input;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [normalizedData, setNormalizedData] = useState<CHART_DATA_VALUE_TYPE[]>(
    [],
  );
  const colorMapping = [];

  const config = useSelector((state: ROOT_STORE_TYPE) => state.config);

  useInit(async () => {
    try {
      // for static mapping only one aggregation data (i.e. first aggregation) will be processed
      // for processing multiple aggregations use dynamic mapping function
      // TODO: for date-histogram generate all the possible data points and then insert the api data into it. 
      const { data: rawData } = data[0] as BAR_CHART_RESPONSE_DATA_TYPE;
      const mutableData = convertToMutableData(rawData);
      if (typeof mappings === "function") {
        const transData = await mappings(mutableData);
        setNormalizedData(transData);
      } else {
        if (mappings) {
          const transData: CHART_DATA_VALUE_TYPE[] = addColorNestedBarResData(
            mutableData,
            mappings,
          );
          setNormalizedData(transData);
        } else {
          const firstLvlMapping = rawData.reduce((acc, cur) => {
            acc[cur.label] = {
              key: cur.label,
            };
            return acc;
          }, {} as GENERAL_MAPPING_DATA_TYPE);
          const transData: CHART_DATA_VALUE_TYPE[] = addColorNestedBarResData(
            mutableData,
            firstLvlMapping,
          );
          setNormalizedData(transData);
        }
      }
    } catch (e) {
      if (e instanceof NetworkError) {
        setError(`Network error with status: ${e.statusCode}`);
      } else if (e instanceof Error) {
        setError(`General error: ${e.message}`);
      } else {
        setError("Unknown error occurred");
      }
    }

    setLoading(false);
  });

  if (loading) {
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
      xAxisLabelSet.add(curSeries.label);
      // TODO: show the datetime in user date format
      // captures the second level value attribute in the normalizedData
      if (Array.isArray(curSeries.value)) {
        for (let j = 0; j < curSeries.value.length; ++j) {
          const curLabel = curSeries.value[j].label;
          if (typeof curLabel === "string") valueLabelSet.add(curLabel);
        }
      }
    }

    const chartSeriesData: ApexAxisChartSeries = [];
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
        }
        if (!isValueAvailable) {
          serializedData.push(0);
        }
      }

      chartSeriesData.push({
        name: label,
        data: serializedData,
      });

      if (mappings?.[label]?.color) {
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
      },
      xaxis: {
        categories: [...xAxisLabelSet],
        axisBorder: {
          show: false,
        },
        axisTicks: {
          show: false,
        },
      },
      tooltip: {
        x: {
          format: "dd/MM/yy HH:mm",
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

    return (
      <section className="basic-bar chart-wrapper py-8">
        <ul className="flex items-center">
          <li className="flex-grow">
            <section className="chart">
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
          <li className="flex justify-center">
            <DynamicIconComponent
              iconName={config.options.noDataIcon}
              iconSize={200}
            />
          </li>
          <li className="text-center">
            <b className="font-medium">No Data</b>
          </li>
        </ul>
      </section>
    );
  }
}
