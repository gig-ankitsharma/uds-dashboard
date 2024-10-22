import ReactApexChart from "react-apexcharts";
import { CSSProperties } from "react";

import { CHART_DATA_TYPE } from "../data-fetch-layer";

interface HISTOGRAM_CHART_TYPE {
  style: CSSProperties;
  data: CHART_DATA_TYPE;
}

export function HistogramChart({ data }: HISTOGRAM_CHART_TYPE) {
  const options: ApexCharts.ApexOptions = {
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
    <ReactApexChart options={options} series={[]} type="area" height={"100%"} />
  );
}
