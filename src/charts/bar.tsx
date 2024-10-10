import ReactApexChart from "react-apexcharts";

const options: ApexCharts.ApexOptions = {
  chart: {
    type: "bar",
    height: 430,
    toolbar: {
      show: false,
    },
    zoom: {
      enabled: false,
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
    offsetX: -6,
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
    shared: true,
    intersect: false,
  },
  xaxis: {
    categories: [],
  },
  yaxis: [
    {
      axisTicks: {
        show: true,
      },
      axisBorder: {
        show: true,
        color: "#008FFB",
      },
      labels: {
        style: {
          colors: "#008FFB",
        },
      },
      tooltip: {
        enabled: true,
      },
    },
  ],
};

interface BarChartType {
  data: { key: string; value: string }[];
  callback: Function;
}

export function BarChart({ data }: BarChartType) {
  return (
    <ReactApexChart options={options} series={[]} type="bar" height={350} />
  );
}
