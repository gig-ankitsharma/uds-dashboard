// @ts-ignore
import React, { CSSProperties, useEffect, useState } from "react";
import ReactApexChart from "react-apexcharts";
import { createPortal } from "react-dom";
import { useSelector } from "react-redux";

import "./donut.css";

import { LSQ_DASHBOARD_ROOT_ELEM_ID } from "../common";
import { useStateMemo } from "../hooks/useStateMemo";
import {
  CHART_OPTIONS_TYPE,
  DYNAMIC_FIELD_MAPPER_FUNCTION_TYPE,
  NetworkError,
} from "../types";
import {
  BAR_CHART_RESPONSE_DATA_TYPE,
  ROOT_STORE_TYPE,
  TABULAR_CHART_RESPONSE_DATA_TYPE,
} from "../reducer";
import { useInit } from "../hooks";
import {
  GENERAL_MAPPING_DATA_TYPE,
  MAPPING_ROW_DATA_TYPE,
} from "../inter-module-communicator";
import {
  addColorNestedBarResData,
  CHART_DATA_VALUE_TYPE,
  convertToMutableData,
} from ".";
import { DynamicIconComponent } from "../icons";
import { LoadingTableShimmer } from "../row/row";

interface DONUT_INPUT_DATA_TYPE extends CHART_OPTIONS_TYPE {
  data: TABULAR_CHART_RESPONSE_DATA_TYPE[] | BAR_CHART_RESPONSE_DATA_TYPE[];
  mappings?: MAPPING_ROW_DATA_TYPE | DYNAMIC_FIELD_MAPPER_FUNCTION_TYPE;
}

interface DONUT_CHART_TYPE {
  style: CSSProperties;
  input: DONUT_INPUT_DATA_TYPE;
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

export function DonutChart({ input }: DONUT_CHART_TYPE) {
  const { options, data, mappings } = input;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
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

  useInit(() => {
    try {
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

  const label = options?.label ?? "";
  let chartLabelText = "";
  if (label) {
    let sum = normalizedData.reduce((acc, cur) => {
      if (typeof cur.value === "string") {
        return acc + parseInt(cur.value);
      } else if (typeof cur.value === "number") {
        return acc + cur.value;
      } else {
        // only the single level values are considered from the
        // normalizedData
        return acc;
      }
    }, 0);

    chartLabelText = sum.toString();
  }

  if (normalizedData.length) {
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
          return normalizedData[seriesIndex].color;
        },
      ],
    };

    return (
      <section className="basic-donut chart-wrapper py-8 flex items-center">
        <ul className="flex items-center flex-grow">
          <li>
            <section className="chart relative">
              <ReactApexChart
                options={chartConfigs}
                series={normalizedData.map((d) => {
                  if (typeof d.value === "string") return parseInt(d.value);
                  else if (typeof d.value === "number") return d.value;
                  else return 0;
                })}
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
                {normalizedData.map((s) => (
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
                    <li className="text-xl font-bold">
                      {(typeof s.value === "string" ||
                        typeof s.value === "number") &&
                        s.value}
                    </li>
                  </ul>
                ))}
              </li>
            </ul>
          </li>
        </ul>

        {tooltipConfig.show && (
          <Portal
            normalizedData={normalizedData}
            tooltipConfig={tooltipConfig}
          />
        )}
      </section>
    );
  } else {
    if (loading) {
      return (
        <section className="chart-wrapper py-4">
          <LoadingTableShimmer />
        </section>
      );
    }

    if (error) {
      return (
        <section className="chart-wrapper py-4">
          <p>{error}</p>
        </section>
      );
    }

    return (
      <section className="basic-donut chart-wrapper py-8 flex items-center">
        <ul>
          <li>
            <DynamicIconComponent iconName={config.options.noDataIcon} />
          </li>
          <li>No Data</li>
        </ul>
      </section>
    );
  }
}

const Portal = ({
  normalizedData,
  tooltipConfig,
}: {
  normalizedData: CHART_DATA_VALUE_TYPE[];
  tooltipConfig: TOOLTIP_CONFIG_STATE_TYPE;
}) => {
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
    data: CHART_DATA_VALUE_TYPE[];
    index: number | null;
    coordinates: {
      x: number;
      y: number;
    };
  }) => {
    function MapNestedValueFieldComponent({
      val,
    }: {
      val: number | string | CHART_DATA_VALUE_TYPE[];
    }) {
      if (typeof val === "number" || typeof val === "string") {
        return <li>{val}</li>;
      } else {
        return (
          <ul>
            {val.map((v) => (
              <MapNestedValueFieldComponent val={v.value} />
            ))}
          </ul>
        );
      }
    }

    if (typeof index === "number") {
      withinPopupTooltipWrapper.style.top = `${y}px`;
      withinPopupTooltipWrapper.style.left = `${x}px`;

      return (
        <section className="custom-tooltip donut bg-white">
          <ul className="flex">
            <li>
              <b>{data[index].label} :&nbsp;</b>
            </li>
            {<MapNestedValueFieldComponent val={data[index].value} />}
          </ul>
        </section>
      );
    }
  };

  return createPortal(
    <ToolTip
      data={normalizedData}
      index={tooltipConfig.seriesIndex}
      coordinates={{ x: tooltipConfig.x, y: tooltipConfig.y }}
    />,
    withinPopupTooltipWrapper,
  );
};
