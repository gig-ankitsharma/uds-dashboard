// @ts-ignore
import React from "react";
import { useDispatch, useSelector } from "react-redux";

import "./row.css";

import {
  CHART_COL,
  Column,
  TAB_COL,
  TabColumn,
  TABS_TYPE,
} from "./column/column";
import { CardColumn, STAT_COL } from "./stat-column/stat-column";
import { useInit } from "../hooks";
import { ENV, init, initConfig, ROOT_STORE_TYPE } from "../reducer";
import {
  LABEL_MAPPING_TYPE,
  MASTER_INPUT_BASIC_ROW_TYPE,
  STAT_COL_MAPPING_DETAILS_TYPE,
} from "../types";
import {
  globalCommunicator,
  MAPPING_ROW_DATA_TYPE,
  TAB_MAPPPING_ROW_DATA_TYPE,
} from "../inter-module-communicator";
import { arrayToObject } from "../common";
import { colors } from "../theme";

type COLS_DATA_TYPE = STAT_COL | CHART_COL | TAB_COL;

export interface ROW_TYPE {
  id: number;
  cols: COLS_DATA_TYPE[];
}

// a temperary logic to use mock APIs
const filterKey =
  localStorage.getItem("use-dummy-uds-apis") === "true"
    ? "mockFilters"
    : "filters";

function initializeColorsForMapping<
  T extends LABEL_MAPPING_TYPE | Record<string, STAT_COL_MAPPING_DETAILS_TYPE>,
>(mappings: T) {
  let autoColorIndex = 0;

  for (const key in mappings) {
    if (!mappings[key].color) {
      mappings[key].color = colors[autoColorIndex++];
    }
  }

  return mappings;
}

function Row({ id }: { id: number }) {
  const cols = useSelector((state: ROOT_STORE_TYPE) => state.row[id].cols);

  return (
    <section key={id} className="row flex flex-wrap gap-6">
      {cols.map((input, i) => {
        // col is of tab type
        if ("tabs" in input) {
          return <TabColumn key={i} id={id} keyIndex={i} input={input} />;
        }
        // if col is stat type
        else if ("stats" in input) {
          return <CardColumn key={i} id={id} childId={i} {...input} />;
        }
        // otherwise its a single level chart data
        else {
          return <Column key={i} id={id} keyIndex={i} input={input} />;
        }
      })}
    </section>
  );
}

interface ROWS_INPUT_DATA_TYPE {
  input: MASTER_INPUT_BASIC_ROW_TYPE[];
  token: string;
  env: ENV;
  host?: string;
}

export function Rows({ input, token, env, host }: ROWS_INPUT_DATA_TYPE) {
  const dispatch = useDispatch();

  useInit(() => {
    const rowConfigs: ROW_TYPE[] = [];
    for (let i = 0; i < input.length; ++i) {
      const curConf = input[i];
      if ("cols" in curConf) {
        const r: ROW_TYPE = {
          id: i,
          cols: [],
        };

        for (const col of curConf.cols) {
          // column is of tab type
          if ("tabs" in col) {
            const colData: TAB_COL = {
              title: col.title,
              tabs: [],
              iconName: col.icon,
              span: col.span,
            };

            let rowMapping: TAB_MAPPPING_ROW_DATA_TYPE = {
              tabs: [],
            };
            for (const tab of col.tabs) {
              const curTabData: TABS_TYPE = {
                value: tab.value,
                isActive: tab.isActive ? true : false,
                type: tab.type,
                data: null,
                api: {
                  payload: {
                    range: tab.range,
                    filters: tab[filterKey],
                    aggregations: tab.aggr,
                  },
                },
                endpoint: tab.endpoint,
                loading: true,
                error: "",
              };

              if (tab.mappings) {
                if (typeof tab.mappings === "function") {
                  rowMapping.tabs.push(tab.mappings);
                } else {
                  let curData = arrayToObject(tab.mappings, (item) => item.key);

                  curData = initializeColorsForMapping(curData);

                  rowMapping.tabs.push(curData);
                }
              }
              // adding a null to preserve tab index in the row mapping -> column mappings
              else {
                rowMapping.tabs.push(null);
              }

              if (tab.options) {
                curTabData.options = tab.options;
              }

              colData.tabs.push(curTabData);
            }

            r.cols.push(colData);
            globalCommunicator.mappings.push(rowMapping);
          }
          // or the column is of flat level object
          else {
            const rowMapping: MAPPING_ROW_DATA_TYPE[] = [];
            // chart column
            if ("title" in col) {
              const colData: CHART_COL = {
                type: col.type,
                data: null,
                title: col.title,
                iconName: col.icon,
                api: {
                  payload: {
                    range: col.range,
                    filters: col[filterKey],
                    aggregations: col.aggr,
                  },
                },
                endpoint: col.endpoint,
                span: col.span,
                loading: true,
                error: "",
              };

              let colMapping: MAPPING_ROW_DATA_TYPE = null;
              if (col.mappings) {
                if (typeof col.mappings === "function") {
                  colMapping = col.mappings;
                } else {
                  if (col.mappings) {
                    colMapping = arrayToObject(
                      col.mappings,
                      (item) => item.key,
                    );

                    colMapping = initializeColorsForMapping(colMapping);
                  }
                }
              }

              if (col.options) {
                colData.options = col.options;
              }

              rowMapping.push(colMapping);
              r.cols.push(colData);
            }
            // stat column
            else {
              const colData: STAT_COL = {
                endpoint: col.endpoint,
                api: {
                  payload: {
                    range: col.range,
                    filters: col[filterKey],
                    aggregations: col.aggr,
                  },
                },
                stats: null,
                loading: true,
                error: "",
              };

              let colMapping: MAPPING_ROW_DATA_TYPE = null;
              if (typeof col.mappings === "function") {
                colMapping = col.mappings;
              } else {
                colMapping = arrayToObject(col.mappings, (item) => item.key);
                colMapping = initializeColorsForMapping(colMapping);
              }

              rowMapping.push(colMapping);
              r.cols.push(colData);
            }
            globalCommunicator.mappings.push(rowMapping);
          }
        }

        rowConfigs.push(r);
      }
    }

    dispatch(init(rowConfigs));
    dispatch(initConfig({ env, host, token }));
  });

  // load the rows from the store
  const rows = useSelector((state: ROOT_STORE_TYPE) => state.row);

  return (
    <>
      {rows.map((r) => {
        return <Row key={r.id} id={r.id} />;
      })}
    </>
  );
}

export function LoadingTableShimmer() {
  const rows: JSX.Element[] = [];
  for (let i = 0; i < 7; i++) {
    rows.push(
      <tr key={i}>
        <td className="bg-gray-200 h-10 w-full p-4"></td>
        <td className="bg-gray-200 h-10 w-full p-4"></td>
        <td className="bg-gray-200 h-10 w-full p-4"></td>
      </tr>,
    );
  }
  return (
    <section className="animate-pulse py-4">
      <table className="min-w-full">
        <thead>
          <tr>
            <th className="bg-gray-300 p-4"></th>
            <th className="bg-gray-300 p-4"></th>
            <th className="bg-gray-300 p-4"></th>
          </tr>
        </thead>
        <tbody>{rows}</tbody>
      </table>
    </section>
  );
}
