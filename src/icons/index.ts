import {
  Analytics,
  DataUsage,
  PieChartOutline,
  TrendingUp,
  FormatListBulleted,
  ChecklistRtl,
  Dvr,
} from "@mui/icons-material";

interface ICON_TYPE {
  [key: string]: typeof Analytics;
}

export const icons: ICON_TYPE = {
  default: Analytics,
  donut: DataUsage,
  pieOutline: PieChartOutline,
  trend: TrendingUp,
  list: FormatListBulleted,
  listChecked: ChecklistRtl,
  active: Dvr,
};
