// @ts-ignore
import React, { CSSProperties, useEffect } from "react";
import ReactApexChart from "react-apexcharts";
import { createPortal } from "react-dom";

import "./donut.css";

import { CHART_DATA_TYPE } from "../data-fetch-layer";
import { globalResponseDataMapper } from ".";
import { CHART_MAPPING_TYPE, CHART_OPTIONS_TYPE } from "../types";
import { LSQ_DASHBOARD_ROOT_ELEM_ID } from "../common";
import { useStateMemo } from "../hooks/useStateMemo";

interface DONUT_INPUT_TYPE extends CHART_OPTIONS_TYPE {
  data: CHART_DATA_TYPE;
  mappings?: CHART_MAPPING_TYPE;
}

interface DONUT_CHART_TYPE {
  style: CSSProperties;
  label: string;
  input: DONUT_INPUT_TYPE;
}

interface DONUT_CHART_DATA_TYPE {
  data: { [key: string]: string | number }[];
}

interface TOOLTIP_CONFIG_STATE_TYPE {
  show: boolean;
  seriesIndex: null | number;
  x: number;
  y: number;
}
const defaultTooltipState: TOOLTIP_CONFIG_STATE_TYPE = {
  show: false,
  seriesIndex: null,
  x: 0,
  y: 0,
};

export function DonutChart({ label, input }: DONUT_CHART_TYPE) {
  const { mappings, data } = input;
  const normalizedData = globalResponseDataMapper(
    data,
    mappings,
  ) as DONUT_CHART_DATA_TYPE;

  const [tooltipConfig, setTooltipConfig] = useStateMemo(
    defaultTooltipState,
    (prevState, curState) => {
      return prevState.seriesIndex !== curState.seriesIndex;
    },
  );
  const chartConfigs: ApexCharts.ApexOptions = {
    chart: {
      type: "donut",
      events: {
        /**
         *
         * @param event
         * @param chartContext
         * @param opts
         */
        mouseLeave: function () {
          setTooltipConfig({ ...defaultTooltipState });
        },
        /**
         *
         * @param event
         * @param chartContext
         * @param config
         */
        // eslint-disable-next-line
        dataPointMouseEnter: function ({}, {}, config) {
          // Get the index of the hovered section
          const hoveredIndex: number = config.dataPointIndex;

          // Select the SVG path element for the hovered section
          const hoveredPath = document.querySelector(
            `.apexcharts-series[data\\:realIndex="${hoveredIndex}"] path`,
          );

          if (hoveredPath) {
            const boundingRect = hoveredPath.getBoundingClientRect();

            setTooltipConfig((curState) => ({
              ...curState,
              show: true,
              seriesIndex: hoveredIndex,
              x: boundingRect.x,
              y: boundingRect.y,
            }));
          }
        },
      },
    },
    stroke: {
      show: false,
      width: 0,
    },
    legend: {
      show: false,
    },
    responsive: [
      {
        breakpoint: 480,
        options: {
          chart: {
            width: 200,
          },
          legend: {
            position: "bottom",
          },
        },
      },
    ],
    tooltip: {
      /**
       * @param { series, seriesIndex, dataPointIndex, w }
       * @returns string
       */
      custom: function () {
        // apexCharts custom tooltip expects HTML element in string format
        // but here we have used react portals to create and control the tooltip
        return "";
      },
    },
    colors: [
      // TODO: bug donut color changes when hovered over the donut
      // @ts-ignore
      function ({ value, seriesIndex, w }) {
        return normalizedData.data[seriesIndex].color;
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

    const ToolTip = ({
      data,
      index,
      coordinates: { x, y },
    }: {
      data: Record<string, string | number>[];
      index: number | null;
      coordinates: {
        x: number;
        y: number;
      };
    }) => {
      if (typeof index === "number") {
        withinPopupTooltipWrapper.style.top = `${y}px`;
        withinPopupTooltipWrapper.style.left = `${x}px`;

        return (
          <section className="custom-tooltip donut bg-white">
            <ul className="flex">
              <li>
                <b>{data[index].label} :&nbsp;</b>
              </li>
              <li>{data[index].value}</li>
            </ul>
          </section>
        );
      }
    };

    return createPortal(
      <ToolTip
        data={normalizedData.data}
        index={tooltipConfig.seriesIndex}
        coordinates={{ x: tooltipConfig.x, y: tooltipConfig.y }}
      />,
      withinPopupTooltipWrapper,
    );
  };

  let chartLabelText = "";
  if (label) {
    let sum = normalizedData.data.reduce(
      (acc, cur) =>
        (typeof cur.value === "number" ? cur.value : parseInt(cur.value)) + acc,
      0,
    );
    chartLabelText = sum.toString();
  }

  return (
    <section className="basic-donut chart-wrapper py-8 flex items-center">
      <ul className="flex items-center flex-grow">
        <li>
          <section className="chart relative">
            <ReactApexChart
              options={chartConfigs}
              series={normalizedData.data.map((d) =>
                typeof d.value === "string" ? parseInt(d.value) : d.value,
              )}
              type="donut"
              height={"100%"}
              width={"100%"}
            />
            {label && (
              <section className="chart-label absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                <ul className="text-center">
                  <li className="text-2xl font-bold">{chartLabelText}</li>
                  <li className="text-sm text-gray-600">{label}</li>
                </ul>
              </section>
            )}
          </section>
        </li>
        <li className="chart-details-section flex-grow">
          <ul>
            <li className="grid gap-4">
              {normalizedData.data.map((s) => (
                <ul className="legend flex-shrink p-4" key={s.label}>
                  <li>
                    <section
                      className="color-box"
                      style={{ background: s.color }}
                    ></section>
                  </li>
                  <li className="whitespace-nowrap text-base text-gray-400">
                    {s.mappedLabel || s.label}
                  </li>
                  <li className="text-xl font-bold">{s.value}</li>
                </ul>
              ))}
            </li>
          </ul>
        </li>
      </ul>

      {tooltipConfig.show && <Portal />}
    </section>
  );
}
