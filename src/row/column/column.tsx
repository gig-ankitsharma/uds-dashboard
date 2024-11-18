// @ts-ignore
import React, { CSSProperties, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";

import "./column.css";

import { API_DATA_TYPE, CHART_OPTIONS_TYPE, CHART_TYPE } from "../../types";
import { HistogramChart, DonutChart, BarChart } from "../../charts/";
import { icons } from "../../icons";
import { TableChart } from "../../charts/table";
import {
  ROOT_STORE_TYPE,
  ROOT_STORE_DISPATCH_TYPE,
  COL_INDEX_TYPE,
  fetchCol,
  TABULAR_CHART_RESPONSE_DATA_TYPE,
  BAR_CHART_RESPONSE_DATA_TYPE,
  switchTab,
} from "../../reducer";
import { LoadingTableShimmer } from "../row";
import {
  globalCommunicator,
  isNonTabMapDataType,
  MAPPING_ROW_DATA_TYPE,
} from "../../inter-module-communicator";
import { StatCards } from "../stat-column/stat-column";

interface BASIC_CHART_DATA_TYPE {
  type: CHART_TYPE;
  data:
    | null
    | TABULAR_CHART_RESPONSE_DATA_TYPE[]
    | BAR_CHART_RESPONSE_DATA_TYPE[];
  api: API_DATA_TYPE;
  loading: {
    show: boolean;
    isMulti?: boolean;
  };
  error: string;
}

export interface TABS_TYPE extends CHART_OPTIONS_TYPE, BASIC_CHART_DATA_TYPE {
  value: string;
  isActive: boolean;
}

export interface TAB_COL {
  title: string;
  iconName: string;
  tabs: TABS_TYPE[];
  span?: number;
}

export interface CHART_COL extends CHART_OPTIONS_TYPE, BASIC_CHART_DATA_TYPE {
  title: string;
  iconName: string;
  span?: number;
}

export interface STAT_COL extends CHART_OPTIONS_TYPE, BASIC_CHART_DATA_TYPE {
  data: null | TABULAR_CHART_RESPONSE_DATA_TYPE[];
  span?: number;
}

function RenderCharts({ parentId, childId, tabId }: COL_INDEX_TYPE) {
  const dispatch = useDispatch<ROOT_STORE_DISPATCH_TYPE>();
  const style: CSSProperties = {};

  const curColData = useSelector((state: ROOT_STORE_TYPE) => {
    const curRow = state.rows[parentId];

    const curCol = curRow.cols[childId];

    if ("tabs" in curCol) {
      if (typeof tabId === "number") {
        return curCol.tabs[tabId];
      }
    } else {
      return curCol;
    }
  });

  if (curColData) {
    const { type, data, api, options, loading, error } = curColData;

    useEffect(() => {
      // TODO: check why the useEffect is not triggered when loading
      // changes when switching rapidly between tabs
      // console.log(tabId, loading.show, "triggered api call");

      if (loading.show) {
        dispatch(
          fetchCol({
            payload: api.payload,
            colIdIndexes: { parentId, childId, tabId },
          }),
        );
      }
    }, [loading.show]);

    const mappingsDetails = useMemo(() => {
      const globalMapping = globalCommunicator.mappings;
      let curMappings: MAPPING_ROW_DATA_TYPE = null;
      if (globalMapping) {
        const curRowMapping = globalMapping[parentId];
        if (curRowMapping) {
          const curColMappings = curRowMapping[childId];
          if (isNonTabMapDataType(curColMappings)) {
            // TODO: check if the color are added here
            curMappings = curColMappings;
          } else {
            if (typeof tabId === "number")
              curMappings = curColMappings.tabs[tabId];
          }
        }
      }

      return curMappings;
    }, [type]);

    if (loading.show) {
      if (loading.isMulti) {
        return (
          <ul>
            <li className="bg-white shadow-md">
              <LoadingTableShimmer size={1} />
            </li>
            <li className="bg-white shadow-md my-4">
              <LoadingTableShimmer size={1} />
            </li>
            <li className="bg-white shadow-md">
              <LoadingTableShimmer size={1} />
            </li>
          </ul>
        );
      } else {
        return <LoadingTableShimmer />;
      }
    }

    if (data) {
      return (
        <>
          {type === CHART_TYPE.BASIC_BARS && (
            <BarChart
              style={style}
              input={{
                data,
                options,
                mappings: mappingsDetails,
              }}
            />
          )}
          {type === CHART_TYPE.BASIC_HISTOGRAM && (
            <HistogramChart
              style={style}
              input={{
                data,
                options,
                mappings: mappingsDetails,
              }}
            />
          )}
          {type === CHART_TYPE.BASIC_DONUT && (
            <DonutChart
              style={style}
              input={{
                data,
                options,
                mappings: mappingsDetails,
              }}
            />
          )}
          {type === CHART_TYPE.BASIC_TABLE && (
            <TableChart
              id={parentId}
              style={style}
              input={{ data, options, mappings: mappingsDetails }}
            />
          )}
          {type === CHART_TYPE.STAT_CARD && (
            <StatCards input={{ data, mappings: mappingsDetails }} />
          )}
        </>
      );
    }

    if (error) {
      return (
        <section key={parentId} className="error">
          <p>{error}</p>
        </section>
      );
    }
  }

  return (
    <section key={parentId} className="invalid-configs">
      <p>Invalid Configs</p>
    </section>
  );
}

interface TABS_COLUMN_TYPE {
  id: number;
  keyIndex: number;
  input: TAB_COL;
}

export function TabColumn({ id, keyIndex, input }: TABS_COLUMN_TYPE) {
  const dispatch = useDispatch<ROOT_STORE_DISPATCH_TYPE>();

  const { tabs, title, iconName, span } = input;
  let activeIndex = 0;
  for (let j = 1; j < tabs.length; ++j) {
    if (tabs[j].isActive) {
      activeIndex = j;
      break;
    }
  }

  const style: CSSProperties = {
    flexGrow: span,
  };

  const ColIcon = icons[iconName] ?? icons.default;

  return (
    <section
      key={keyIndex}
      style={style}
      className="col flex-grow col-with-tabs bg-white shadow-lg p-5"
    >
      <ul className="col-title-section flex font-bold items-center gap-2">
        <li>
          <section className="col-symbol flex justify-center items-center size-9">
            <ColIcon fontSize="small" />
          </section>
        </li>
        <li>{title}</li>
      </ul>
      <section className="col-data-section">
        <section className="tabs-buttons pt-4">
          {tabs.map((t, tabIndex) => {
            if (t.isActive) {
              return (
                <button
                  key={t.value}
                  className="tab-buttons py-2 px-6 bg-blue-700 border-blue-700 hover:border-blue-700 focus:border-blue-700 focus:outline-none text-white"
                >
                  {t.value}
                </button>
              );
            } else {
              return (
                <button
                  key={t.value}
                  className="tab-buttons py-2 px-6 border hover:border-blue-700 focus:border-blue-700 focus:outline-none"
                  onClick={() =>
                    dispatch(
                      switchTab({
                        colIdIndexes: {
                          parentId: id,
                          childId: keyIndex,
                          tabId: tabIndex,
                        },
                      }),
                    )
                  }
                >
                  {t.value}
                </button>
              );
            }
          })}
        </section>
        <section className="tabs-outlet py-4">
          {tabs[activeIndex] && (
            <RenderCharts
              parentId={id}
              childId={keyIndex}
              tabId={activeIndex}
            />
          )}
        </section>
      </section>
    </section>
  );
}

interface COLUMN_TYPE {
  id: number;
  keyIndex: number;
  input: CHART_COL;
}
export function Column({ id, keyIndex, input }: COLUMN_TYPE) {
  const { title, span, iconName } = input;

  const ColIcon = icons[iconName] ?? icons.default;

  const style: CSSProperties = {
    flexGrow: span,
  };

  return (
    <section
      key={keyIndex}
      className="col flex-grow col-with-chart bg-white shadow-md p-5"
      style={style}
    >
      <ul className="flex font-bold items-center gap-2">
        <li>
          <section className="col-symbol flex justify-center items-center size-9">
            <ColIcon fontSize="small" />
          </section>
        </li>
        <li>{title}</li>
      </ul>
      <section className="py-4 chart-wrapper-parent">
        <RenderCharts parentId={id} childId={keyIndex} />
      </section>
    </section>
  );
}

interface RENDER_STATS_CARDS_TYPE {
  id: number;
  keyIndex: number;
  input: STAT_COL;
}
export function CardColumn({ id, keyIndex, input }: RENDER_STATS_CARDS_TYPE) {
  const { span } = input;
  const style: CSSProperties = {
    flexGrow: span,
  };

  return (
    <section style={style} className="col flex flex-col flex-grow stat-cards">
      <RenderCharts parentId={id} childId={keyIndex} />
    </section>
  );
}
