// @ts-ignore
import React, { CSSProperties } from "react";
import { useDispatch, useSelector } from "react-redux";

import { API_DATA_TYPE, CHART_OPTIONS_TYPE, CHART_TYPE } from "../../types";
import { useInit } from "../../hooks/useInit";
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
} from "../../reducer";

interface BASIC_CHART_DATA_TYPE {
  type: CHART_TYPE;
  data:
    | null
    | TABULAR_CHART_RESPONSE_DATA_TYPE[]
    | BAR_CHART_RESPONSE_DATA_TYPE[];
  api: API_DATA_TYPE;
  loading: boolean;
  error: string;
  endpoint: string;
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

function RenderCharts({ parentId, childId, tabId }: COL_INDEX_TYPE) {
  const dispatch = useDispatch<ROOT_STORE_DISPATCH_TYPE>();
  const style: CSSProperties = {};

  const curColData = useSelector((state: ROOT_STORE_TYPE) => {
    const curRow = state.row[parentId];

    if (curRow) {
      const curCol = curRow.cols[childId];

      if ("tabs" in curCol) {
        if (typeof tabId === "number") {
          return curCol.tabs[tabId];
        }
      } else {
        if ("data" in curCol) {
          return curCol;
        }
      }
    }

    return null;
  });

  if (curColData) {
    const { type, data, api, options, endpoint, loading, error } = curColData;

    useInit(() => {
      dispatch(
        fetchCol({
          payload: api.payload,
          colIdIndexes: { parentId, childId, tabId },
          endpoint,
        }),
      );
    });

    if (loading) {
      return <LoadingTableShimmer />;
    }

    if (data) {
      return (
        <>
          {type === CHART_TYPE.BASIC_BARS && (
            <BarChart style={style} data={data} />
          )}
          {type === CHART_TYPE.BASIC_HISTOGRAM && (
            <HistogramChart style={style} data={data} />
          )}
          {type === CHART_TYPE.BASIC_DONUT && (
            <DonutChart
              style={style}
              input={{
                data,
                options,
              }}
            />
          )}
          {type === CHART_TYPE.BASIC_TABLE && (
            <TableChart id={parentId} style={style} input={{ data, options }} />
          )}
        </>
      );
    }

    if (error) {
      return (
        <section key={parentId} className="error py-4">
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
        <section className="tabs-buttons pt-4">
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
                parentId={id}
                childId={keyIndex}
                tabId={activeIndex}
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
      <RenderCharts parentId={id} childId={keyIndex} />
    </section>
  );
}

function LoadingTableShimmer() {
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
