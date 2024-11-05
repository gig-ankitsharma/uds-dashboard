// @ts-ignore
import React, { CSSProperties } from "react";
import { useDispatch, useSelector } from "react-redux";

import { API_DATA_TYPE, CHART_OPTIONS_TYPE, CHART_TYPE } from "../../types";
import { apiHandler, CHART_DATA_TYPE } from "../../data-fetch-layer";
import { useInit } from "../../hooks/useInit";
import { HistogramChart, DonutChart, BarChart } from "../../charts/";
import { icons } from "../../icons";
import { TableChart } from "../../charts/table";
import { setData } from "../../reducer/rows.slice";
import { ROOT_STORE_TYPE } from "../../reducer/store";

export interface TABS_TYPE extends CHART_OPTIONS_TYPE {
  value: string;
  isActive: boolean;
  type: CHART_TYPE;
  data: CHART_DATA_TYPE | null;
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
  data: CHART_DATA_TYPE | null;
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
  input: INPUT_CHART_DATA_DETAILS_TYPE;
}
function RenderCharts({
  id,
  childId,
  tabId,
  input: { type, options, api },
}: RENDER_CHART_TYPE) {
  const dispatch = useDispatch();
  const style: CSSProperties = {};

  const data = useSelector((state: ROOT_STORE_TYPE) => {
    const curRow = state.row[id];

    if (curRow) {
      const curCol = curRow.cols[childId];

      if ("data" in curCol && curCol.data) {
        return curCol.data;
      }
    }

    return null;
  });

  useInit(async () => {
    try {
      const data = await apiHandler.GET(api);
      dispatch(
        setData({
          parentId: id,
          childId: childId,
          tabId,
          data,
        }),
      );
    } catch (e) {
      console.error(e);
    }
  });

  if (data) {
    return (
      <>
        {type === CHART_TYPE.BASIC_BARS && (
          <BarChart style={style} input={{ data, mappings: api.mappings }} />
        )}
        {type === CHART_TYPE.BASIC_HISTOGRAM && (
          <HistogramChart data={data} style={style} />
        )}
        {type === CHART_TYPE.BASIC_DONUT && (
          <DonutChart
            label={options?.label ?? ""}
            style={style}
            input={{ mappings: api.mappings, data }}
          />
        )}
        {type === CHART_TYPE.BASIC_TABLE && (
          <TableChart
            id={id}
            style={style}
            input={{ data, options, mappings: api.mappings }}
          />
        )}
      </>
    );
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
          <section className="col-symbol flex justify-center items-center size-9">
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
          <section className="col-symbol flex justify-center items-center size-9">
            <ColIcon fontSize="small" />
          </section>
        </li>
        <li>{title}</li>
      </ul>
      <RenderCharts id={id} childId={keyIndex} input={input} />
    </section>
  );
}
