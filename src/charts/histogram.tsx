// @ts-ignore
import React, { CSSProperties } from "react";
import ReactApexChart from "react-apexcharts";

import {
  BAR_CHART_RESPONSE_DATA_TYPE,
  TABULAR_CHART_RESPONSE_DATA_TYPE,
} from "../reducer";
import {
  CHART_OPTIONS_TYPE,
  DYNAMIC_FIELD_MAPPER_FUNCTION_TYPE,
} from "../types";
import { MAPPING_ROW_DATA_TYPE } from "../inter-module-communicator";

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

  const chartOptions: ApexCharts.ApexOptions = {
    chart: {
      type: "area",
      toolbar: {
        show: false,
      },
      zoom: {
        enabled: false,
      },
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      curve: "smooth",
    },
    xaxis: {
      type: "datetime",
      categories: [
        "2018-09-19T00:00:00.000Z",
        "2018-09-19T01:30:00.000Z",
        "2018-09-19T02:30:00.000Z",
        "2018-09-19T03:30:00.000Z",
        "2018-09-19T04:30:00.000Z",
        "2018-09-19T05:30:00.000Z",
        "2018-09-19T06:30:00.000Z",
      ],
    },
    tooltip: {
      x: {
        format: "dd/MM/yy HH:mm",
      },
    },
  };

  return (
    <ReactApexChart
      options={chartOptions}
      series={[]}
      type="area"
      height={"100%"}
    />
  );
}
