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

  // const [tooltipConfig, setTooltipConfig] = useStateMemo(
  //   defaultTooltipState,
  //   (prevState, curState) => {
  //     return prevState.seriesIndex !== curState.seriesIndex;
  //   },
  // );

  const config = useSelector((state: ROOT_STORE_TYPE) => state.config);

  useInit(async () => {
    try {
      // for static mapping only one aggregation data (i.e. first aggregation) will be processed
      // for processing multiple aggregations use dynamic mapping function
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
      // plotOptions: {
      //   bar: {
      //     horizontal: false,
      //     dataLabels: {
      //       position: "top",
      //     },
      //   },
      // },
      // dataLabels: {
      //   enabled: true,
      //   offsetX: 0,
      //   offsetY: 5,
      //   style: {
      //     fontSize: "12px",
      //     colors: ["#fff"],
      //   },
      // },
      // stroke: {
      //   show: true,
      //   width: 2,
      //   colors: ["#fff"],
      // },
      xaxis: {
        // type: "datetime",
        // categories: ["123", "234"],
        categories: [...xAxisLabelSet],
      },
      // tooltip: {
      //   x: {
      //     format: "dd/MM/yy HH:mm",
      //   },
      // },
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
      // colors: [
      //   // TODO: bug bar color changes when hovered over the bars
      //   // @ts-ignore
      //   function (props) {
      //     const { seriesIndex, dataPointIndex } = props;
      //     const curSeriesVal = normalizedData[dataPointIndex].value;

      //     if (Array.isArray(curSeriesVal)) {
      //       if (curSeriesVal && curSeriesVal[seriesIndex]) {
      //         return curSeriesVal[seriesIndex].color;
      //       }
      //     }

      //     return "#000000";
      //   },
      // ],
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

  return (
    // <ReactApexChart
    //   options={
    //     {
    //       chart: {
    //         type: "line",
    //         toolbar: {
    //           show: false,
    //         },
    //         zoom: {
    //           enabled: false,
    //         },
    //       },
    //       dataLabels: {
    //         enabled: false,
    //       },
    //       stroke: {
    //         curve: "straight",
    //       },
    //       title: {
    //         text: "Product Trends by Month",
    //         align: "left",
    //       },
    //       // grid: {
    //       //   row: {
    //       //     colors: ["#f3f3f3", "transparent"], // takes an array which will be repeated on columns
    //       //     opacity: 0.5,
    //       //   },
    //       // },
    //       xaxis: {
    //         type: "category",
    //         categories: [
    //           "Jan",
    //           "Feb",
    //           "Mar",
    //           "Apr",
    //           "May",
    //           "Jun",
    //           "Jul",
    //           "Aug",
    //           "Sep",
    //         ],
    //       },
    //     }
    //     // chartOptions
    //   }
    //   series={[
    //     {
    //       name: "Desktops",
    //       data: [10, 41, 35, 51, 49, 62, 69, 91, 148],
    //     },
    //     {
    //       name: "Laptops",
    //       data: [148, 91, 69, 62, 49, 51, 35, 41, 10],
    //     },
    //   ]}
    //   type="line"
    //   height={350}
    // />
    <ReactApexChart
      type="line"
      series={[
        {
          name: "Series 1",
          data: [
            [1731996000000, 34],
            [1731999600000, 43],
            [1732003200000, 31],
            [1732006800000, 43],
            [1732014000000, 33],
            [1732017600000, 52],
          ],
        },
      ]}
      options={{
        chart: {
          type: "line",
          toolbar: {
            show: false,
          },
          zoom: {
            enabled: false,
          },
          // id: "basic-bar",
        },
        dataLabels: {
          enabled: false,
        },
        stroke: {
          curve: "smooth",
        },
        xaxis: {
          type: "datetime",
        },
        markers: {
          size: 2,
        },
      }}
      height={"100%"}
      width={"100%"}
    ></ReactApexChart>
  );
}
