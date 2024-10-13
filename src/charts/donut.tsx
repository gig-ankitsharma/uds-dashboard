import { useEffect, useState } from "react";
import ReactApexChart from "react-apexcharts";
import { createPortal } from "react-dom";

import "./donut.css";

import { CHART_DATA_TYPE } from "../data-fetch-layer";

interface DonutChartType {
  label: string;
  data: CHART_DATA_TYPE;
}

interface DONUT_CHART_DATA_TYPE {
  series: { [key: string]: string | number }[];
}

export function DonutChart({ label, data }: DonutChartType) {
  const normalizedData = data as DONUT_CHART_DATA_TYPE;

  const defaultTooltipState = { show: false, series: [], seriesIndex: 0 };
  const [showTooltip, setShowTooltip] = useState(defaultTooltipState);
  const options: ApexCharts.ApexOptions = {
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
      // @ts-ignore
      function ({ value, seriesIndex, w }) {
        return normalizedData.series[seriesIndex].color;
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
            <b>{normalizedData.series[showTooltip.seriesIndex].label}</b>
          </li>
          <li>
            <b>{normalizedData.series[showTooltip.seriesIndex].value}</b>
          </li>
        </ul>
      </section>,
      withinPopupTooltipWrapper,
    );
  };

  let chartLabelText = "";
  if (label) {
    let sum = normalizedData.series.reduce(
      (acc, cur) =>
        (typeof cur.value === "number" ? cur.value : parseInt(cur.value)) + acc,
      0,
    );
    chartLabelText = sum.toString();
  }

  return (
    <section className="donut-chart">
      <ul>
        <li className="chart-section">
          <section className="chart">
            <ReactApexChart
              options={options}
              series={normalizedData.series.map((d) =>
                typeof d.value === "string" ? parseInt(d.value) : d.value,
              )}
              type="donut"
              height={350}
            />
          </section>
          {label && (
            <section className="chart-label">
              <ul>
                <li className="text-2xl font-bold">{chartLabelText}</li>
                <li className="text-sm text-gray-600">{label}</li>
              </ul>
            </section>
          )}
        </li>
        <li className="chart-details-section">
          <ul>
            <li>
              {normalizedData.series.map((s) => (
                <ul className="legend" key={s.label}>
                  <li>
                    <section
                      className="color-box"
                      style={{ background: s.color }}
                    ></section>
                  </li>
                  <li className="text-base text-gray-400">{s.label}</li>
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
