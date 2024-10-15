import { useReducer } from "react";

import "./index.css";

import { arrayToObject } from "./common";
import {
  LABEL_MAPPING_TYPE,
  MASTER_INPUT_BASIC_ROW_TYPE,
  STAT_COL_MAPPING_DETAILS_TYPE,
} from "./types";
import { STAT_CARD_DATA_TYPE } from "./row/stat-column/stat-column";
import { Row, RowType } from "./row/row";
import { rowsReducer } from "./reducer/rows.reducer";
import { RowsStoreProvider } from "./reducer/rows.store";
import { colors, defaultColor } from "./theme";
import { CHART_COL, TAB_COL, TABS_TYPE } from "./row/column/column";
import { STAT_COL } from "./row/stat-column/stat-column";

export type DashboardCreaterAppType = RowType[];

export function LSQ_DASHBOARD_LIB({
  config,
  token,
}: {
  config: MASTER_INPUT_BASIC_ROW_TYPE[];
  token: string;
  env: string;
  region: string;
  url?: string; // optional otherwise use lookup for url
  notifyTokenExpired: () => void;
}) {
  const normalizedConfig: RowType[] = [];

  for (let i = 0; i < config.length; ++i) {
    const curConf = config[i];
    if ("cols" in curConf) {
      const rowData = curConf;

      const r: RowType = {
        id: i,
        cols: [],
        span: "",
      };

      for (const col of rowData.cols) {
        // column is of tab type
        if ("tabs" in col) {
          const colData: TAB_COL = {
            title: col.title,
            tabs: [],
            iconName: col.icon,
          };

          if (col.span) {
            r.span += `${col.span}fr `;
          } else {
            r.span += "1fr ";
          }

          for (const tab of col.tabs) {
            const curTabData: TABS_TYPE = {
              value: tab.value,
              isActive: tab.isActive ? true : false,
              type: tab.type,
              data: null,
              api: {
                url: "",
                payload: { ...tab.filters, isTab: true },
                mappings: arrayToObject(tab.mappings, (item) => item.key),
              },
            };

            curTabData.api.mappings = initializeColorsForMapping<
              ReturnType<() => typeof curTabData.api.mappings>
            >(curTabData.api.mappings);

            if (tab.options) {
              curTabData.options = tab.options;
            }

            colData.tabs.push(curTabData);
          }

          r.cols.push(colData);
        }
        // column is of basic chart type
        else {
          // chart column
          if ("title" in col) {
            const colData: CHART_COL = {
              type: col.type,
              data: null,
              title: col.title,
              iconName: col.icon,
              api: {
                url: "",
                payload: col.filters,
                mappings: arrayToObject(col.mappings, (item) => item.key),
              },
            };

            colData.api.mappings = initializeColorsForMapping<
              ReturnType<() => typeof colData.api.mappings>
            >(colData.api.mappings);

            if (col.span) {
              r.span += `${col.span}fr `;
            } else {
              r.span += "1fr ";
            }

            if (col.options) {
              colData.options = col.options;
            }

            r.cols.push(colData);
          }
          // stat column
          else {
            const colData: STAT_COL = {
              api: {
                url: "",
                payload: col.filters,
                mappings: arrayToObject(col.mappings, (item) => item.key),
              },
              stats: {},
            };

            // hardcoding 300px as min width for statistics cards
            r.span += "minmax(300px, 1fr) ";

            const colorsMap = initializeColorsForMapping<
              ReturnType<() => typeof colData.api.mappings>
            >(colData.api.mappings);
            for (const key in colData.api.mappings) {
              const statData: STAT_CARD_DATA_TYPE = {
                text: "",
                iconName: colData.api.mappings[key].icon,
                subText: colData.api.mappings[key].value ?? "<empty text>",
                color: colorsMap[key].color ?? defaultColor,
              };

              colData.stats[key] = statData;
            }

            r.cols.push(colData);
          }
        }
      }

      normalizedConfig.push(r);
    }
  }

  const [rows, dispatch] = useReducer<typeof rowsReducer>(
    rowsReducer,
    normalizedConfig,
  );

  return (
    <RowsStoreProvider reducerData={[rows, dispatch]}>
      <section className="lib w-full px-6">
        {rows.map((r) => {
          // remove the tralling white spaces
          const rowSpan = r.span.trim();

          return <Row key={r.id} id={r.id} cols={r.cols} span={rowSpan} />;
        })}
      </section>
    </RowsStoreProvider>
  );
}

function initializeColorsForMapping<
  T extends
    | LABEL_MAPPING_TYPE
    | { [key: string]: STAT_COL_MAPPING_DETAILS_TYPE },
>(mappings: T) {
  let autoColorIndex = 0;

  for (const key in mappings) {
    if (!mappings[key].color) {
      mappings[key].color = colors[autoColorIndex++];
    }
  }

  return mappings;
}
