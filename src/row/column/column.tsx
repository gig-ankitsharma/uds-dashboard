import { CSSProperties } from "react";

import { API_DATA_TYPE, CHART_OPTIONS_TYPE, CHART_TYPE } from "../../types";
import {
  apiHandler,
  CHART_DATA_TYPE,
  TABLE_DATA_TYPE,
} from "../../data-fetch-layer";
import { useRowsStore } from "../../reducer/rows.store";
import { useInit } from "../../hooks/useInit";
import { ROWS_REDUCER_ACTIONS } from "../../reducer/rows.reducer";
import { HistogramChart, DonutChart, BarChart } from "../../charts/";
import { icons } from "../../icons";
import { TableChart } from "../../charts/table";

export interface TABS_TYPE extends CHART_OPTIONS_TYPE {
  value: string;
  isActive: boolean;
  type: CHART_TYPE;
  data: CHART_DATA_TYPE | TABLE_DATA_TYPE | null;
  api: API_DATA_TYPE;
}

export interface TAB_COL {
  title: string;
  iconName: string;
  tabs: TABS_TYPE[];
  span?: string;
}

interface INPUT_CHART_DATA_DETAILS_TYPE extends CHART_OPTIONS_TYPE {
  type: CHART_TYPE;
  data: CHART_DATA_TYPE | TABLE_DATA_TYPE | null;
  api: API_DATA_TYPE;
}

export interface CHART_COL extends INPUT_CHART_DATA_DETAILS_TYPE {
  title: string;
  iconName: string;
  span?: string;
}

interface RENDER_CHART_TYPE {
  id: number;
  childId: number;
  tabId?: number;
  isTab: boolean;
  input: INPUT_CHART_DATA_DETAILS_TYPE;
}
function RenderCharts({
  id,
  childId,
  tabId,
  isTab,
  input: { type, data, options, api },
}: RENDER_CHART_TYPE) {
  const style: CSSProperties = {};

  const dispatch = useRowsStore()[1];

  useInit(() => {
    apiHandler
      .GET(api)
      .then((data) => {
        dispatch({
          data: data,
          parentId: id,
          childId: childId,
          tabId,
          type: isTab
            ? ROWS_REDUCER_ACTIONS.SET_TABS_DATA
            : ROWS_REDUCER_ACTIONS.SET_ROOT_DATA,
        });
      })
      .catch(console.error);
  });

  if (data) {
    if ("series" in data) {
      return (
        <>
          {type === CHART_TYPE.BASIC_BARS && (
            <section key={id} style={style} className="basic-bars">
              <BarChart data={data} />
            </section>
          )}
          {type === CHART_TYPE.BASIC_HISTOGRAM && (
            <section key={id} style={style} className="basic-histogram">
              <HistogramChart data={data} />
            </section>
          )}
          {type === CHART_TYPE.BASIC_DONUT && (
            <section key={id} style={style} className="basic-donut">
              <DonutChart label={options?.label ?? ""} data={data} />
            </section>
          )}
        </>
      );
    } else if ("thead" in data && "tbody" in data) {
      return <TableChart id={id} style={style} input={{ data, options }} />;
    }
  }

  return (
    <section key={id} className="loading-data">
      <p>Loading...</p>
    </section>
  );
}

interface TABS_COLUMN_TYPE {
  id: number;
  keyIndex: number;
  input: TAB_COL;
}

export function TabColumn({ id, keyIndex, input }: TABS_COLUMN_TYPE) {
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
      <ul className="flex font-bold items-center gap-2">
        <li>
          <section className="icon-wrapper flex justify-center items-center size-9">
            <ColIcon fontSize="small" />
          </section>
        </li>
        <li>{title}</li>
      </ul>
      <section className="tab">
        <section className="tabs-buttons py-4">
          {tabs.map((t, index) => {
            if (activeIndex === index) {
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
                >
                  {t.value}
                </button>
              );
            }
          })}
        </section>
        <section className="tabs-outlet">
          <section className="tab">
            {tabs[activeIndex] && (
              <RenderCharts
                id={id}
                childId={keyIndex}
                tabId={activeIndex}
                isTab={true}
                input={{
                  type: tabs[activeIndex].type,
                  data: tabs[activeIndex].data,
                  api: tabs[activeIndex].api,
                }}
              />
            )}
          </section>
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
          <section className="icon-wrapper flex justify-center items-center size-9">
            <ColIcon fontSize="small" />
          </section>
        </li>
        <li>{title}</li>
      </ul>
      <section className="chart-section">
        <RenderCharts id={id} childId={keyIndex} isTab={false} input={input} />
      </section>
    </section>
  );
}
