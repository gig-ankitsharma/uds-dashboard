// @ts-ignore
import React, { CSSProperties, useEffect, useState } from "react";
import ReactApexChart from "react-apexcharts";
import { createPortal } from "react-dom";

import "./bar.css";

import { LSQ_DASHBOARD_ROOT_ELEM_ID } from "../common";
import {
  BAR_CHART_RESPONSE_DATA_TYPE,
  TABULAR_CHART_RESPONSE_DATA_TYPE,
} from "../reducer";
import {
  CHART_OPTIONS_TYPE,
  DYNAMIC_FIELD_MAPPER_FUNCTION_TYPE,
} from "../types";
import {
  GENERAL_MAPPING_DATA_TYPE,
  MAPPING_ROW_DATA_TYPE,
} from "../inter-module-communicator";
import {
  addColorNestedBarResData,
  CHART_DATA_VALUE_TYPE,
  convertToMutableData,
} from ".";
import { useInit } from "../hooks";

interface BAR_INPUT_DATA_TYPE extends CHART_OPTIONS_TYPE {
  data: TABULAR_CHART_RESPONSE_DATA_TYPE[] | BAR_CHART_RESPONSE_DATA_TYPE[];
  mappings?: MAPPING_ROW_DATA_TYPE | DYNAMIC_FIELD_MAPPER_FUNCTION_TYPE;
}

interface BAR_CHART_PROP_TYPE {
  style: CSSProperties;
  input: BAR_INPUT_DATA_TYPE;
}

interface BAR_CHART_DATA_TYPE {
  data: {
    label: string;
    value: {
      label: string;
      value: number;
      color: string;
    }[];
  }[];
}

// type guard for the BAR_CHART_DATA_TYPE
function isBarChartDataType(data: any): data is BAR_CHART_DATA_TYPE {
  if (typeof data !== "object" || data === null) return false;

  if ("data" in data) {
    const { data: series } = data;

    for (let i = 0; i < series; ++i) {
      const curSeries = series[i];
      if (!("label" in curSeries) || !("value" in curSeries)) {
        return false;
      }

      if (!Array.isArray(curSeries.value)) {
        return false;
      }

      for (let j = 0; j < curSeries.value.length; ++j) {
        const curSubSeries = curSeries.value[j];

        if (!("label" in curSubSeries) || !("value" in curSubSeries)) {
          return false;
        }
      }
    }
  }

  return true;
}

export function BarChart({ input }: BAR_CHART_PROP_TYPE) {
  const { options, data, mappings } = input;
  const defaultTooltipState = { show: false, series: [], seriesIndex: 0 };
  const [showTooltip, setShowTooltip] = useState(defaultTooltipState);

  const barChartData = data as BAR_CHART_RESPONSE_DATA_TYPE[];

  const [normalizedData, setNormalizedData] = useState<CHART_DATA_VALUE_TYPE[]>(
    [],
  );

  useInit(() => {
    if (typeof mappings === "function") {
      // TODO: provide dynamic mappings
    } else {
      // for static mapping only one aggregation data (i.e. first aggregation) will be processed
      // for processing multiple aggregations use dynamic mapping function
      const { data: rawData } = data[0] as BAR_CHART_RESPONSE_DATA_TYPE;
      const mutableData = convertToMutableData(rawData);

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
  });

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
          /**
           * @param event
           * @param chartContext
           * @param opts
           */
          mouseLeave: function () {
            setShowTooltip({ ...defaultTooltipState });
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
      tooltip: {
        /**
         * @param series,
         * @param seriesIndex,
         * @param dataPointIndex,
         * @param w
         * @returns
         */
        custom: function ({ series, seriesIndex }) {
          setShowTooltip({
            show: true,
            series,
            seriesIndex,
          });
          return "";
        },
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
        // TODO: bug bar color changes when hovered over the bars
        // @ts-ignore
        function (props) {
          const { seriesIndex, dataPointIndex } = props;
          const curSeriesVal = normalizedData[dataPointIndex].value;

          if (Array.isArray(curSeriesVal)) {
            if (curSeriesVal && curSeriesVal[seriesIndex]) {
              return curSeriesVal[seriesIndex].color;
            }
          }

          return "#000000";
        },
      ],
    };

    const rootContainer = document.querySelector(
      `#${LSQ_DASHBOARD_ROOT_ELEM_ID}`,
    );
    const withinPopupTooltipWrapper = document.createElement("section");
    withinPopupTooltipWrapper.classList.add(
      "within-popup-tooltip-portal-wrapper",
    );
    const tooltipTail = document.createElement("section");
    tooltipTail.classList.add("tooltip-tail");
    withinPopupTooltipWrapper.append(tooltipTail);

    const Portal = () => {
      useEffect(() => {
        rootContainer?.appendChild(withinPopupTooltipWrapper);

        return () => {
          rootContainer?.removeChild(withinPopupTooltipWrapper);
        };
      });

      return createPortal(
        <section className="custom-tooltip bar">
          <ul>
            <li>
              <b>{normalizedData[showTooltip.seriesIndex].label}</b>
            </li>
            <li>
              {/* TODO: get the index of the data which is hovered and show the respective data  */}
              {/* <b>{data.series[showTooltip.seriesIndex].value[0].label}</b> */}
            </li>
          </ul>
        </section>,
        withinPopupTooltipWrapper,
      );
    };

    return (
      <section className="basic-bar chart-wrapper py-8">
        <ul className="flex items-center">
          <li className="flex-grow">
            <section className="chart">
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

        {showTooltip.show && <Portal />}
      </section>
    );
  } else {
    return (
      <section className="chart-wrapper">
        <p>Invalid Bar chart configuration</p>
      </section>
    );
  }
}
