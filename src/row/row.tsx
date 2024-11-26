// @ts-ignore
import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import "./row.css";

import {
  CHART_COL,
  Column,
  STAT_COL,
  TAB_COL,
  TABS_TYPE,
} from "./column/column";
import { useInit } from "../hooks";
import {
  addCol,
  addData,
  addRow,
  addTab,
  CONFIG_DATA_TYPE,
  ENV,
  initConfig,
  LIB_GLOBAL_OPTIONS_TYPE,
  refetchAllRows,
  ROOT_STORE_DISPATCH_TYPE,
  ROOT_STORE_TYPE,
  ROWS_FILTERS_TYPE,
} from "../reducer";
import {
  LABEL_MAPPING_TYPE,
  MASTER_INPUT_BASIC_ROW_TYPE,
  NetworkError,
  STAT_COL_MAPPING_DETAILS_TYPE,
} from "../types";
import { globalCommunicator } from "../inter-module-communicator";
import { arrayToObject } from "../common";
import { colors } from "../theme";

export type COLS_DATA_TYPE = STAT_COL | CHART_COL | TAB_COL;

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

function Row({ id }: { id: string }) {
  const curRowColKeys = useSelector(
    (state: ROOT_STORE_TYPE) => state.grid.rows[id].colsRef,
  );

  return (
    <section key={id} className="row flex flex-wrap gap-6">
      {curRowColKeys.map((colKey) => (
        <Column key={colKey} colKey={colKey} />
      ))}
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
  const canInitDataFetch = useRef(false);

  useInit(async () => {
    let colCount = 0,
      tabsCount = 0,
      configCount = 0;
    for (let i = 0; i < input.length; ++i) {
      const curConf = input[i];
      if ("cols" in curConf) {
        const colsRef: string[] = [];
        for (const col of curConf.cols) {
          const colKey = `col-${colCount++}`;
          colsRef.push(colKey);

          // column is of tab type
          if ("tabs" in col) {
            const colData: TAB_COL = {
              title: col.title,
              tabs: [],
              iconName: col.icon,
              span: col.span,
            };

            const tabKeys: string[] = [];
            for (const tab of col.tabs) {
              const tabKey = `tab-${tabsCount++}`;
              tabKeys.push(tabKey);

              const curTabData: TABS_TYPE = {
                value: tab.value,
                isActive: tab.isActive ? true : false,
              };

              const config: CONFIG_DATA_TYPE = {
                fetchDataStatus: true,
                type: tab.type,
                data: null,
                api: {
                  payload: {
                    filters: tab[filterKey],
                    aggregations: tab.aggr,
                  },
                },
                loading: {
                  show: tab.isActive ? true : false,
                },
                error: "",
              };

              if (tab.options) {
                config.options = tab.options;
              }

              const configKey = `config-${configCount++}`;
              dispatch(
                addData({
                  config,
                  configKey,
                }),
              );
              dispatch(
                addTab({
                  tabKey,
                  config: curTabData,
                  configKey,
                }),
              );

              if (tab.mappings) {
                if (typeof tab.mappings === "function") {
                  globalCommunicator.mappings[configKey] = tab.mappings;
                } else {
                  const curData = arrayToObject(
                    tab.mappings,
                    (item) => item.key,
                  );
                  globalCommunicator.mappings[configKey] =
                    initializeColorsForMapping(curData);
                }
              }

              colData.tabs.push(curTabData);
            }

            dispatch(
              addCol({
                colKey,
                config: colData,
                isTab: true,
                tabKeys,
              }),
            );
          }
          // or the column is of flat level object
          else {
            // chart column
            if ("title" in col) {
              const colData: CHART_COL = {
                title: col.title,
                iconName: col.icon,
                span: col.span,
              };

              const configKey = `config-${configCount++}`;
              const config: CONFIG_DATA_TYPE = {
                fetchDataStatus: true,
                type: col.type,
                data: null,
                api: {
                  payload: {
                    filters: col[filterKey],
                    aggregations: col.aggr,
                  },
                },
                loading: {
                  show: true,
                },
                error: "",
              };

              if (col.options) {
                config.options = col.options;
              }

              dispatch(
                addData({
                  configKey,
                  config,
                }),
              );

              dispatch(
                addCol({
                  colKey,
                  config: colData,
                  isTab: false,
                  configKey,
                }),
              );

              if (col.mappings) {
                if (typeof col.mappings === "function") {
                  globalCommunicator.mappings[configKey] = col.mappings;
                } else {
                  if (col.mappings) {
                    const curColMapping = arrayToObject(
                      col.mappings,
                      (item) => item.key,
                    );

                    globalCommunicator.mappings[configKey] =
                      initializeColorsForMapping(curColMapping);
                  }
                }
              }
            }
            // stat column
            else {
              const colData: STAT_COL = {};

              const configKey = `config-${configCount++}`;
              const config: CONFIG_DATA_TYPE = {
                fetchDataStatus: true,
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
                },
                error: "",
              };

              dispatch(
                addData({
                  config,
                  configKey,
                }),
              );

              dispatch(
                addCol({
                  colKey,
                  config: colData,
                  isTab: false,
                  configKey,
                }),
              );

              if (typeof col.mappings === "function") {
                globalCommunicator.mappings[configKey] = col.mappings;
              } else {
                const curColMapping = arrayToObject(
                  col.mappings,
                  (item) => item.key,
                );
                globalCommunicator.mappings[configKey] =
                  initializeColorsForMapping(curColMapping);
              }
            }
          }
        }

        dispatch(
          addRow({
            rowKey: `row-${i}`,
            colsRef,
          }),
        );
      }
    }

    try {
      if (!globalCommunicator.notifyAppLoaderStatus) {
        throw {
          message: "Please provide function in notifyAppLoaderStatus prop",
        };
      }

      globalCommunicator.notifyAppLoaderStatus(true);

      if (globalCommunicator.getToken) {
        const token = await globalCommunicator.getToken();

        dispatch(initConfig({ env, host, token, filters, options }));

        // after the token is fetched the Unified dashboard is properly
        // rendered in the application, so we can initiate API calls requests
        // to fetch the data for columns safely at this point
        canInitDataFetch.current = true;
      }
    } catch (e) {
      if (e instanceof NetworkError) {
        setTokenError(`Network error with status: ${e.statusCode}`);
      } else if (e instanceof Error) {
        setTokenError(`General error: ${e.message}`);
      } else {
        setTokenError("Unknown error occurred");
      }

      if (globalCommunicator.notifyAppLoaderStatus)
        globalCommunicator.notifyAppLoaderStatus(false);
    }

    setTokenLoading(false);
  });

  useEffect(() => {
    if (canInitDataFetch.current) {
      dispatch(
        refetchAllRows({
          filters,
        }),
      );
    }
  }, [filters]);

  // load the rows from the store
  const rows = useSelector((state: ROOT_STORE_TYPE) => state.grid.rowkeys);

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
          return <Row key={r} id={r} />;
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
