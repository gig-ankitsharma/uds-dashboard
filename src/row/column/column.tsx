import { CSSProperties, useState } from "react";

import { API_DATA_TYPE, CHART_OPTIONS_TYPE, CHART_TYPE } from "../../common";
import {
  apiHandler,
  CHART_DATA_TYPE,
  TABLE_DATA_TYPE,
} from "../../data-fetch-layer";
import { useRowsStore } from "../../reducer/rows.store";
import { useInit } from "../../hooks/useInit";
import { ROWS_REDUCER_ACTIONS } from "../../reducer/rows.reducer";
import { BarChart } from "../../charts/bar";
import { HistogramChart } from "../../charts/histogram";
import { DonutChart } from "../../charts/donut";
import { icons } from "../../icons";

export interface TAB_COL {
  title: string;
  iconName: string;
  tabs: TABS_TYPE[];
  minWidth?: string;
}

export interface TABS_TYPE extends CHART_OPTIONS_TYPE {
  value: string;
  isActive: boolean;
  type: CHART_TYPE;
  data: CHART_DATA_TYPE | TABLE_DATA_TYPE | null;
  api: API_DATA_TYPE;
}

interface INPUT_CHART_DATA_DETAILS_TYPE extends CHART_OPTIONS_TYPE {
  type: CHART_TYPE;
  data: CHART_DATA_TYPE | TABLE_DATA_TYPE | null;
  api: API_DATA_TYPE;
  minWidth?: string;
}

export interface CHART_COL extends INPUT_CHART_DATA_DETAILS_TYPE {
  title: string;
  iconName: string;
}

interface RENDER_CHART_TYPE {
  id: number;
  input: INPUT_CHART_DATA_DETAILS_TYPE;
  childId: number;
  tabId?: number;
  isTab: boolean;
}

interface FILTER_INPUTS_TYPE {
  key: string;
  value: string;
}

function RenderCharts({
  id,
  childId,
  tabId,
  isTab,
  input: { options, data, api, type, minWidth },
}: RENDER_CHART_TYPE) {
  const [searchInput, setSearchInput] = useState("");
  const [selectedFilterOption, setSelectedFilterOption] = useState("");
  const [filterInputs, setFilterInputs] = useState<FILTER_INPUTS_TYPE[]>([]);
  const dispatch = useRowsStore()[1];

  useInit(() => {
    apiHandler
      .GET(api)
      .then((data) => {
        if (options?.filter && options?.filter.enable) {
          const filterMenuOptions = new Set<string>();
          if ("thead" in data && "tbody" in data && data.tbody) {
            for (const curTableRowData of data.tbody) {
              filterMenuOptions.add(curTableRowData[options.filter.attr]);
            }
          }

          const currentFilterInputs: FILTER_INPUTS_TYPE[] = [];
          currentFilterInputs.push({ key: "", value: "Choose here" });
          filterMenuOptions.forEach((v) =>
            currentFilterInputs.push({ key: v, value: v }),
          );

          setFilterInputs(currentFilterInputs);
        }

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

  return (
    <>
      {options && (
        <section className="options">
          {options.search && options.search.enable && (
            <input
              type="text"
              placeholder="Search"
              onChange={(e) => setSearchInput(e.target.value)}
            />
          )}
          {options.filter && options.filter.enable && (
            <select
              name=""
              value={selectedFilterOption}
              onChange={(e) => setSelectedFilterOption(e.target.value)}
            >
              {filterInputs.map((o) => (
                <option key={o.key} value={o.key}>
                  {o.value}
                </option>
              ))}
            </select>
          )}
        </section>
      )}
      <RenderChartComponent
        id={id}
        data={data}
        type={type}
        options={options}
        searchInput={searchInput}
        selectedFilterOption={selectedFilterOption}
        minWidth={minWidth}
      />
    </>
  );
}

interface RENDER_CHART_COMPONENT_TYPE extends CHART_OPTIONS_TYPE {
  id: number;
  data: CHART_DATA_TYPE | TABLE_DATA_TYPE | null;
  type: CHART_TYPE;
  searchInput: string;
  selectedFilterOption: string;
  minWidth?: string;
}
function RenderChartComponent({
  id,
  type,
  data,
  options,
  searchInput,
  selectedFilterOption,
  minWidth,
}: RENDER_CHART_COMPONENT_TYPE) {
  // TODO: Add configured CSS
  // const style: CSSProperties = { minWidth };
  const style: CSSProperties = {};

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
      const { thead, tbody } = data;

      if (thead && tbody) {
        const curTableRows = tbody
          .filter((curTbody) => {
            if (!options) return true;

            if (!selectedFilterOption) return true;

            return (
              curTbody[options.search.attr]
                .toLowerCase()
                .indexOf(searchInput.toLowerCase()) > -1 &&
              curTbody[options.filter.attr] === selectedFilterOption
            );
          })
          .map((tb, i) => (
            <tr key={i}>
              {thead.map((th) => (
                <td key={tb[th]}>{tb[th]}</td>
              ))}
            </tr>
          ));

        return (
          <section key={id} style={style} className="basic-table">
            <table>
              <thead>
                <tr>
                  {thead.map((th) => (
                    <th key={th}>{th}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {curTableRows.length === 0 && (
                  <tr>
                    <td colSpan={thead.length}>
                      No Data matching any filters...
                    </td>
                  </tr>
                )}
                {curTableRows.length > 0 && curTableRows}
              </tbody>
            </table>
          </section>
        );
      }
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
  const { tabs, title } = input;
  let activeIndex = 0;
  for (let j = 1; j < tabs.length; ++j) {
    if (tabs[j].isActive) {
      activeIndex = j;
      break;
    }
  }

  // TODO: Add configured CSS
  // const style: CSSProperties = { minWidth };
  const style: CSSProperties = {};

  const ColIcon = icons[input.iconName] ?? icons.default;

  return (
    <section
      key={keyIndex}
      style={style}
      className="col col-with-tabs bg-white shadow-lg p-5"
    >
      <ul className="flex font-bold items-center gap-2">
        <li>
          <section className="icon-wrapper grid place-content-center size-9">
            <ColIcon fontSize="small" />
          </section>
        </li>
        <li>{input.title}</li>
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
  const ColIcon = icons[input.iconName] ?? icons.default;

  return (
    <section
      key={keyIndex}
      className="col col-with-chart bg-white shadow-md p-5"
    >
      <ul className="flex font-bold items-center gap-2">
        <li>
          <section className="icon-wrapper grid place-content-center size-9">
            <ColIcon fontSize="small" />
          </section>
        </li>
        <li>{input.title}</li>
      </ul>
      <section className="chart">
        <RenderCharts id={id} childId={keyIndex} isTab={false} input={input} />
      </section>
    </section>
  );
}
