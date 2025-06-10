// @ts-ignore
import React from "react";
import { useDispatch, useSelector } from "react-redux";
import "./column.css";
import { CHART_TYPE } from "../../types";
import { HistogramChart, DonutChart, BarChart } from "../../charts/";
import { DynamicIconComponent } from "../../icons";
import { TableChart } from "../../charts/table";
import { switchTab } from "../../reducer";
import { StatCards } from "../stat-column/stat-column";
function RenderCharts({ configKey }) {
  const style = {};
  const curColConfig = useSelector((state) => {
    return state.grid.config[configKey];
  });
  if (curColConfig) {
    const { type } = curColConfig;
    return React.createElement(
      React.Fragment,
      null,
      type === CHART_TYPE.BASIC_BARS &&
        React.createElement(BarChart, { style: style, configKey: configKey }),
      type === CHART_TYPE.BASIC_HISTOGRAM &&
        React.createElement(HistogramChart, {
          style: style,
          configKey: configKey,
        }),
      type === CHART_TYPE.BASIC_DONUT &&
        React.createElement(DonutChart, { style: style, configKey: configKey }),
      type === CHART_TYPE.BASIC_TABLE &&
        React.createElement(TableChart, { style: style, configKey: configKey }),
      type === CHART_TYPE.STAT_CARD &&
        React.createElement(StatCards, { configKey: configKey }),
    );
  }
  return React.createElement(
    "section",
    { className: "invalid-configs" },
    React.createElement("p", null, "Invalid Configs"),
  );
}
function TabColumn({ tabKeys, config }) {
  const dispatch = useDispatch();
  const allTabs = useSelector((state) => {
    return state.grid.tabs;
  });
  const tabs = tabKeys.map((tabKey) =>
    Object.assign(Object.assign({}, allTabs[tabKey]), { tabKey }),
  );
  const { title, iconName, span } = config;
  let activeIndex = 0;
  for (let i = 1; i < tabs.length; ++i) {
    if (tabs[i].config.isActive) {
      activeIndex = i;
      break;
    }
  }
  const loading = useSelector((state) => {
    const allConfigs = state.grid.config;
    const activeTabConfigs = allConfigs[tabs[activeIndex].configKey];
    return activeTabConfigs.loading.show;
  });
  const style = {
    flexGrow: span,
  };
  return React.createElement(
    "section",
    {
      style: style,
      className: "col flex-grow col-with-tabs bg-white shadow-lg p-5",
    },
    React.createElement(
      "ul",
      { className: "col-title-section flex font-bold items-center gap-2" },
      React.createElement(
        "li",
        null,
        React.createElement(
          "section",
          { className: "col-symbol flex justify-center items-center size-9" },
          React.createElement(DynamicIconComponent, { iconName: iconName }),
        ),
      ),
      React.createElement("li", null, title),
    ),
    React.createElement(
      "section",
      { className: "col-data-section" },
      React.createElement(
        "section",
        { className: "tabs-buttons pt-4" },
        tabs.map((t) => {
          const tab = t.config;
          if (loading) {
            return React.createElement(
              "button",
              {
                key: tab.value || tab.icon,
                className: "tab-buttons py-2 px-6 border focus:outline-none",
                disabled: true,
              },
              tab.icon &&
                React.createElement(DynamicIconComponent, {
                  iconName: tab.icon,
                }),
              tab.value,
            );
          } else {
            if (tab.isActive) {
              return React.createElement(
                "button",
                {
                  key: tab.value || tab.icon,
                  className:
                    "tab-buttons py-2 px-6 bg-sky-100 border text-sky-500 border-sky-400 hover:border-sky-500 focus:border-sky-500 focus:outline-none",
                },
                tab.icon &&
                  React.createElement(DynamicIconComponent, {
                    iconName: tab.icon,
                  }),
                tab.value,
              );
            } else {
              return React.createElement(
                "button",
                {
                  key: tab.value || tab.icon,
                  className:
                    "tab-buttons py-2 px-6 border hover:border-sky-500 focus:border-sky-500 focus:outline-none",
                  onClick: () =>
                    dispatch(
                      // TODO: fix the below error
                      // @ts-ignore
                      switchTab({
                        activeTabKey: t.tabKey,
                        curTabKeys: tabKeys,
                      }),
                    ),
                },
                tab.icon &&
                  React.createElement(DynamicIconComponent, {
                    iconName: tab.icon,
                  }),
                tab.value,
              );
            }
          }
        }),
      ),
      React.createElement(
        "section",
        { className: "tabs-outlet pt-4" },
        tabs[activeIndex] &&
          React.createElement(RenderCharts, {
            configKey: tabs[activeIndex].configKey,
          }),
      ),
    ),
  );
}
function GeneralColumn({ config, configKey }) {
  const { title, span, iconName } = config;
  const style = {
    flexGrow: span,
  };
  return React.createElement(
    "section",
    {
      className: "col flex-grow col-with-chart bg-white shadow-md p-5",
      style: style,
    },
    React.createElement(
      "ul",
      { className: "flex font-bold items-center gap-2" },
      React.createElement(
        "li",
        null,
        React.createElement(
          "section",
          { className: "col-symbol flex justify-center items-center size-9" },
          React.createElement(DynamicIconComponent, { iconName: iconName }),
        ),
      ),
      React.createElement("li", null, title),
    ),
    React.createElement(
      "section",
      { className: "py-4 chart-wrapper-parent" },
      React.createElement(RenderCharts, { configKey: configKey }),
    ),
  );
}
function StatColumn({ config, configKey }) {
  const { span } = config;
  const style = {
    flexGrow: span,
  };
  return React.createElement(
    "section",
    { style: style, className: "col flex flex-col flex-grow stat-cards" },
    React.createElement(RenderCharts, { configKey: configKey }),
  );
}
export function isTabCol(col) {
  if ("tabs" in col) return true;
  return false;
}
function isGenCol(col) {
  if ("title" in col) return true;
  return false;
}
export const Column = ({ colKey }) => {
  const col = useSelector((state) => state.grid.cols[colKey]);
  const { config, configKey, tabKeys } = col;
  if (tabKeys) {
    return React.createElement(TabColumn, { tabKeys: tabKeys, config: config });
  } else {
    if (isGenCol(config)) {
      return React.createElement(GeneralColumn, {
        configKey: configKey,
        config: config,
      });
    } else {
      return React.createElement(StatColumn, {
        configKey: configKey,
        config: config,
      });
    }
  }
};
