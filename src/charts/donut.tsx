import { CSSProperties, useEffect, useState } from "react";
import ReactApexChart from "react-apexcharts";
import { createPortal } from "react-dom";

import "./donut.css";

import { CHART_DATA_TYPE } from "../data-fetch-layer";
import { globalResponseDataMapper } from ".";
import { CHART_MAPPING_TYPE, CHART_OPTIONS_TYPE } from "../types";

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

export function DonutChart({ label, input }: DONUT_CHART_TYPE) {
  const { mappings, data, options } = input;
  const normalizedData = globalResponseDataMapper(
    data,
    mappings,
  ) as DONUT_CHART_DATA_TYPE;

  const defaultTooltipState = { show: false, series: [], seriesIndex: 0 };
  const [showTooltip, setShowTooltip] = useState(defaultTooltipState);
  const chartConfigs: ApexCharts.ApexOptions = {
    chart: {
      type: "donut",
      events: {
        mouseLeave: function (event, chartContext, opts) {
          setShowTooltip({ ...defaultTooltipState });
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
      custom: function ({ series, seriesIndex, dataPointIndex, w }) {
        setShowTooltip({
          show: true,
          series,
          seriesIndex,
        });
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

  const rootContainer = document.querySelector("#root");
  const withinPopupTooltipWrapper = document.createElement("div");
  withinPopupTooltipWrapper.classList.add(
    "within-popup-tooltip-portal-wrapper",
  );
  const tooltipTail = document.createElement("div");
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
      <section className="custom-donut-tooltip">
        <ul>
          <li>
            <b>{normalizedData.data[showTooltip.seriesIndex].label}</b>
          </li>
          <li>
            <b>{normalizedData.data[showTooltip.seriesIndex].value}</b>
          </li>
        </ul>
      </section>,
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

      {showTooltip.show && <Portal />}
    </section>
  );
}
