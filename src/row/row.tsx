// @ts-ignore
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import "./row.css";

import {
  CardColumn,
  CHART_COL,
  Column,
  STAT_COL,
  TAB_COL,
  TabColumn,
  TABS_TYPE,
} from "./column/column";
import { useInit } from "../hooks";
import {
  ENV,
  init,
  initConfig,
  LIB_GLOBAL_OPTIONS_TYPE,
  refetchAllRows,
  ROOT_STORE_DISPATCH_TYPE,
  ROOT_STORE_TYPE,
  ROWS_FILTERS_TYPE,
} from "../reducer";
import {
  CHART_TYPE,
  LABEL_MAPPING_TYPE,
  MASTER_INPUT_BASIC_ROW_TYPE,
  NetworkError,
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

function isStatCol(col: any): col is STAT_COL {
  if (col.type === CHART_TYPE.STAT_CARD) return true;

  return false;
}

export function isTabCol(col: any): col is TAB_COL {
  if ("tabs" in col) return true;

  return false;
}

function Row({ id }: { id: number }) {
  const cols = useSelector((state: ROOT_STORE_TYPE) => state.rows[id].cols);

  return (
    <section key={id} className="row flex flex-wrap gap-6">
      {cols.map((input, i) => {
        // col is of tab type
        if ("tabs" in input) {
          return <TabColumn key={i} id={id} keyIndex={i} input={input} />;
        }
        // otherwise its a single level chart data
        else {
          if (isStatCol(input)) {
            return <CardColumn key={i} id={id} keyIndex={i} input={input} />;
          } else {
            return <Column key={i} id={id} keyIndex={i} input={input} />;
          }
        }
      })}
    </section>
  );
}

interface ROWS_INPUT_DATA_TYPE {
  input: MASTER_INPUT_BASIC_ROW_TYPE[];
  env: ENV;
  host?: string;
  filters: ROWS_FILTERS_TYPE;
  options: LIB_GLOBAL_OPTIONS_TYPE;
}

export function Rows({
  input,
  env,
  host,
  filters,
  options,
}: ROWS_INPUT_DATA_TYPE) {
  const dispatch = useDispatch<ROOT_STORE_DISPATCH_TYPE>();
  const [tokenError, setTokenError] = useState("");
  const [tokenLoading, setTokenLoading] = useState(true);

  useInit(async () => {
    const rowConfigs: ROW_TYPE[] = [];
    for (let i = 0; i < input.length; ++i) {
      const curConf = input[i];
      if ("cols" in curConf) {
        const r: ROW_TYPE = {
          id: i,
          cols: [],
        };

        const colsMapping: (
          | MAPPING_ROW_DATA_TYPE
          | TAB_MAPPPING_ROW_DATA_TYPE
        )[] = [];
        for (const col of curConf.cols) {
          // column is of tab type
          if ("tabs" in col) {
            const colData: TAB_COL = {
              title: col.title,
              tabs: [],
              iconName: col.icon,
              span: col.span,
            };

            const tabMappings: TAB_MAPPPING_ROW_DATA_TYPE = {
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
                    filters: tab[filterKey],
                    aggregations: tab.aggr,
                  },
                },
                loading: {
                  show: true,
                },
                error: "",
              };

              if (tab.mappings) {
                if (typeof tab.mappings === "function") {
                  tabMappings.tabs.push(tab.mappings);
                } else {
                  let curData = arrayToObject(tab.mappings, (item) => item.key);

                  curData = initializeColorsForMapping(curData);

                  tabMappings.tabs.push(curData);
                }
              }
              // adding a null to preserve tab index in the row mapping -> column mappings
              else {
                tabMappings.tabs.push(null);
              }

              if (tab.options) {
                curTabData.options = tab.options;
              }

              colData.tabs.push(curTabData);
            }

            r.cols.push(colData);
            colsMapping.push(tabMappings);
          }
          // or the column is of flat level object
          else {
            let curColMapping: MAPPING_ROW_DATA_TYPE = null;
            // chart column
            if ("title" in col) {
              const colData: CHART_COL = {
                type: col.type,
                data: null,
                title: col.title,
                iconName: col.icon,
                api: {
                  payload: {
                    filters: col[filterKey],
                    aggregations: col.aggr,
                  },
                },
                span: col.span,
                loading: {
                  show: true,
                },
                error: "",
              };

              if (col.mappings) {
                if (typeof col.mappings === "function") {
                  curColMapping = col.mappings;
                } else {
                  if (col.mappings) {
                    curColMapping = arrayToObject(
                      col.mappings,
                      (item) => item.key,
                    );

                    curColMapping = initializeColorsForMapping(curColMapping);
                  }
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
                type: col.type,
                api: {
                  payload: {
                    filters: col[filterKey],
                    aggregations: col.aggr,
                  },
                },
                data: null,
                loading: {
                  show: true,
                  isMulti: true,
                },
                error: "",
              };

              if (typeof col.mappings === "function") {
                curColMapping = col.mappings;
              } else {
                curColMapping = arrayToObject(col.mappings, (item) => item.key);
                curColMapping = initializeColorsForMapping(curColMapping);
              }

              r.cols.push(colData);
            }

            colsMapping.push(curColMapping);
          }
        }

        globalCommunicator.mappings.push(colsMapping);
        rowConfigs.push(r);
      }
    }

    try {
      if (globalCommunicator.getToken) {
        const token = await globalCommunicator.getToken();

        dispatch(initConfig({ env, host, token, filters, options }));
        dispatch(init(rowConfigs));
      }
    } catch (e) {
      if (e instanceof NetworkError) {
        setTokenError(`Network error with status: ${e.statusCode}`);
      } else if (e instanceof Error) {
        setTokenError(`General error: ${e.message}`);
      } else {
        setTokenError("Unknown error occurred");
      }
    }

    setTokenLoading(false);
  });

  useEffect(() => {
    dispatch(refetchAllRows({ filters }));
  }, [filters]);

  // load the rows from the store
  const rows = useSelector((state: ROOT_STORE_TYPE) => state.rows);

  if (tokenLoading) {
    return <LoadingTableShimmer />;
  }

  if (tokenError) {
    return (
      <section className="token-error p-10 text-center">{tokenError}</section>
    );
  }

  if (rows.length) {
    return (
      <>
        {rows.map((r) => {
          return <Row key={r.id} id={r.id} />;
        })}
      </>
    );
  } else {
    return (
      <section>
        No rows configured, please configure the rowData prop for the library
      </section>
    );
  }
}

export function LoadingTableShimmer({ size = 7 }: { size?: number }) {
  const rows: JSX.Element[] = [];
  for (let i = 0; i < size; i++) {
    rows.push(
      <tr key={i}>
        <td className="bg-gray-200 h-10 w-full p-4"></td>
        <td className="bg-gray-200 h-10 w-full p-4"></td>
        <td className="bg-gray-200 h-10 w-full p-4"></td>
      </tr>,
    );
  }
  return (
    <section className="animate-pulse">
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
