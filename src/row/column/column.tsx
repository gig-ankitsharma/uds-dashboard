// @ts-ignore
import React, { CSSProperties, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";

import "./column.css";

import { CHART_TYPE } from "../../types";
import { HistogramChart, DonutChart, BarChart } from "../../charts/";
import { icons } from "../../icons";
import { TableChart } from "../../charts/table";
import {
  ROOT_STORE_TYPE,
  ROOT_STORE_DISPATCH_TYPE,
  fetchCol,
  switchTab,
} from "../../reducer";
import { LoadingTableShimmer } from "../row";
import { globalCommunicator } from "../../inter-module-communicator";
import { StatCards } from "../stat-column/stat-column";

export interface TABS_TYPE {
  value: string;
  isActive: boolean;
}

export interface TAB_COL {
  title: string;
  iconName: string;
  tabs: TABS_TYPE[];
  span?: number;
}

export interface CHART_COL {
  title: string;
  iconName: string;
  span?: number;
}

export interface STAT_COL {
  span?: number;
}

interface RENDER_CHART_PROP_TYPE {
  configKey: string;
}

function RenderCharts({ configKey }: RENDER_CHART_PROP_TYPE) {
  const dispatch = useDispatch<ROOT_STORE_DISPATCH_TYPE>();
  const style: CSSProperties = {};

  const curColConfig = useSelector((state: ROOT_STORE_TYPE) => {
    return state.grid.config[configKey];
  });

  if (curColConfig) {
    const { type, options, data, loading, error } = curColConfig;

    useEffect(() => {
      // TODO: check why the useEffect is not triggered when loading
      // changes when switching rapidly between tabs
      // console.log(tabId, loading.show, "triggered api call");

      if (loading.show) {
        dispatch(
          fetchCol({
            configKey,
          }),
        );
      }
    }, [loading.show]);

    const mappingsDetails = useMemo(() => {
      const globalMapping = globalCommunicator.mappings;

      if (globalMapping && globalMapping[configKey]) {
        return globalMapping[configKey];
      }

      return null;
    }, []);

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
                type,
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
                type,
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
                type,
                data,
                options,
                mappings: mappingsDetails,
              }}
            />
          )}
          {type === CHART_TYPE.BASIC_TABLE && (
            <TableChart
              style={style}
              input={{ type, data, options, mappings: mappingsDetails }}
            />
          )}
          {type === CHART_TYPE.STAT_CARD && (
            <StatCards input={{ type, data, mappings: mappingsDetails }} />
          )}
        </>
      );
    }

    if (error) {
      return (
        <section className="error">
          <p>{error}</p>
        </section>
      );
    }
  }

  return (
    <section className="invalid-configs">
      <p>Invalid Configs</p>
    </section>
  );
}

interface TABS_COLUMN_TYPE {
  tabKeys: string[];
  config: TAB_COL;
}

function TabColumn({ tabKeys, config }: TABS_COLUMN_TYPE) {
  const dispatch = useDispatch<ROOT_STORE_DISPATCH_TYPE>();

  const allTabs = useSelector((state: ROOT_STORE_TYPE) => {
    return state.grid.tabs;
  });

  const tabs = tabKeys.map((tabKey) => ({ ...allTabs[tabKey], tabKey }));

  const { title, iconName, span } = config;

  let activeIndex: null | number = null;
  for (let i = 0; i < tabs.length; ++i) {
    if (tabs[i].config.isActive) {
      activeIndex = i;
      break;
    }
  }

  const style: CSSProperties = {
    flexGrow: span,
  };

  const ColIcon = icons[iconName] ?? icons.default;

  return (
    <section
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
          {tabs.map((t) => {
            const tab = t.config;

            if (typeof activeIndex === "number") {
              if (tab.isActive) {
                return (
                  <button
                    key={tab.value}
                    className={
                      "tab-buttons py-2 px-6 bg-blue-700 border-blue-700 hover:border-blue-700 focus:border-blue-700 focus:outline-none text-white"
                    }
                  >
                    {tab.value}
                  </button>
                );
              } else {
                return (
                  <button
                    key={tab.value}
                    className={
                      "tab-buttons py-2 px-6 border hover:border-blue-700 focus:border-blue-700 focus:outline-none"
                    }
                    onClick={() =>
                      dispatch(
                        switchTab({
                          activeTabKey: t.tabKey,
                          curTabKeys: tabKeys,
                        }),
                      )
                    }
                  >
                    {tab.value}
                  </button>
                );
              }
            } else {
              return (
                <button
                  key={tab.value}
                  className={"tab-buttons py-2 px-6 border focus:outline-none"}
                  disabled={true}
                >
                  {tab.value}
                </button>
              );
            }
          })}
        </section>
        <section className="tabs-outlet py-4">
          {activeIndex === null && <LoadingTableShimmer />}
          {typeof activeIndex == "number" && tabs[activeIndex] && (
            <RenderCharts configKey={tabs[activeIndex].configKey} />
          )}
        </section>
      </section>
    </section>
  );
}

interface GENERAL_COLUMN_TYPE {
  config: CHART_COL;
  configKey: string;
}
function GeneralColumn({ config, configKey }: GENERAL_COLUMN_TYPE) {
  const { title, span, iconName } = config;

  const ColIcon = icons[iconName] ?? icons.default;

  const style: CSSProperties = {
    flexGrow: span,
  };

  return (
    <section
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
        <RenderCharts configKey={configKey} />
      </section>
    </section>
  );
}

interface RENDER_STATS_CARDS_TYPE {
  config: STAT_COL;
  configKey: string;
}
function StatColumn({ config, configKey }: RENDER_STATS_CARDS_TYPE) {
  const { span } = config;
  const style: CSSProperties = {
    flexGrow: span,
  };

  return (
    <section style={style} className="col flex flex-col flex-grow stat-cards">
      <RenderCharts configKey={configKey} />
    </section>
  );
}

export function isTabCol(col: any): col is TAB_COL {
  if ("tabs" in col) return true;

  return false;
}

function isGenCol(col: any): col is CHART_COL {
  if ("title" in col) return true;

  return false;
}

export const Column = ({ colKey }: { colKey: string }) => {
  const col = useSelector((state: ROOT_STORE_TYPE) => state.grid.cols[colKey]);
  const { config, configKey, tabKeys } = col;

  if (tabKeys) {
    return (
      <TabColumn tabKeys={tabKeys as string[]} config={config as TAB_COL} />
    );
  } else {
    if (isGenCol(config)) {
      return <GeneralColumn configKey={configKey as string} config={config} />;
    } else {
      return <StatColumn configKey={configKey as string} config={config} />;
    }
  }
};
