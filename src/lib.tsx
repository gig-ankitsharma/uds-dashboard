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
  env,
  region,
  url,
  notifyTokenExpired,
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
      };

      for (const col of rowData.cols) {
        // column is of tab type
        if ("tabs" in col) {
          const colData: TAB_COL = {
            title: col.title,
            tabs: [],
            iconName: col.icon,
            span: col.span,
          };

          for (const tab of col.tabs) {
            const curTabData: TABS_TYPE = {
              value: tab.value,
              isActive: tab.isActive ? true : false,
              type: tab.type,
              data: null,
              api: {
                url: "",
                payload: { ...tab.filters, isTab: true },
              },
            };

            if (tab.mappings) {
              if (typeof tab.mappings === "function") {
                curTabData.api.mappings = tab.mappings;
              } else {
                curTabData.api.mappings = arrayToObject(
                  tab.mappings,
                  (item) => item.key,
                );
              }

              if (curTabData.api.mappings) {
                const curMappings = curTabData.api.mappings;

                if (typeof curMappings === "object") {
                  curTabData.api.mappings =
                    initializeColorsForMapping(curMappings);
                }
              }
            }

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
              },
              span: col.span,
            };

            if (col.mappings) {
              if (typeof col.mappings === "function") {
                colData.api.mappings = col.mappings;
              } else {
                colData.api.mappings = arrayToObject(
                  col.mappings,
                  (item) => item.key,
                );
              }

              if (colData.api.mappings) {
                colData.api.mappings = initializeColorsForMapping(
                  colData.api.mappings,
                );
              }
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

            const colorsMap = initializeColorsForMapping(
              colData.api.mappings as {
                [key: string]: STAT_COL_MAPPING_DETAILS_TYPE;
              },
            );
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
          return <Row key={r.id} id={r.id} cols={r.cols} />;
        })}
      </section>
    </RowsStoreProvider>
  );
}

function initializeColorsForMapping<
  T extends LABEL_MAPPING_TYPE | Record<string, STAT_COL_MAPPING_DETAILS_TYPE>,
  K extends keyof string,
>(mappings: Record<K, T>) {
  let autoColorIndex = 0;

  for (const key in mappings) {
    if (!mappings[key].color) {
      mappings[key].color = colors[autoColorIndex++];
    }
  }

  return mappings as Record<K, T>;
}
