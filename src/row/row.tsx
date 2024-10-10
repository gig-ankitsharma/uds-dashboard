import { CSSProperties, useState } from "react";

import "./row.css";

import {
  API_DATA_TYPE,
  CHART_OPTIONS_TYPE,
  CHART_TYPE,
  STAT_COL_MAPPING_DETAILS_TYPE,
} from "../common";
import { useInit } from "../hooks/useInit";
import {
  apiHandler,
  CHART_DATA_TYPE,
  TABLE_DATA_TYPE,
} from "../data-fetch-layer";
import { useRowsStore } from "../reducer/rows.store";
import { ROWS_REDUCER_ACTIONS } from "../reducer/rows.reducer";
import { StatCard, StatCardDataType } from "../stat-label/stat-label";
import { DonutChart } from "../charts/donut";
import { HistogramChart } from "../charts/histogram";
import { BarChart } from "../charts/bar";
import { icons } from "../icons";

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

export interface TAB_COL {
  title: string;
  iconName: string;
  tabs: TABS_TYPE[];
  minWidth?: string;
}

interface STAT_COL_API_DATA_TYPE extends API_DATA_TYPE {
  mappings: {
    [key: string]: STAT_COL_MAPPING_DETAILS_TYPE;
  };
}

export interface STAT_COL {
  api: STAT_COL_API_DATA_TYPE;
  stats: { [key: string]: StatCardDataType };
  minWidth?: string;
}

type COLS_DATA_TYPE = STAT_COL | CHART_COL | TAB_COL;

export interface RowType {
  id: number;
  cols: COLS_DATA_TYPE[];
}

export function Row({ id, cols }: RowType) {
  return (
    <section key={id} className="row flex flex-wrap items-center gap-4">
      {cols.map((input, i) => {
        // col is of tab type
        if ("tabs" in input) {
          const { tabs, title } = input;
          let activeIndex = 0;
          for (let j = 1; j < tabs.length; ++j) {
            if (tabs[j].isActive) {
              activeIndex = j;
              break;
            }
          }

          const style: CSSProperties = {
            minWidth: input.minWidth,
          };

          const ColIcon = icons[input.iconName] ?? icons.default;

          return (
            <section key={i} style={style} className="col col-with-tabs">
              <ul className="title-section">
                <li>
                  <ColIcon />
                </li>
                <li className="font-bold">{title}</li>
              </ul>
              <section className="tab">
                <section className="tabs-buttons">
                  {tabs.map((t) => (
                    <button key={t.value} className="tab-buttons">
                      {t.value}
                    </button>
                  ))}
                </section>
                <section className="tabs-outlet">
                  <section className="tab">
                    {tabs[activeIndex] && (
                      <RenderCharts
                        id={id}
                        childId={i}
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
        // if col is stat type
        else if ("stats" in input) {
          return <RenderStatCard key={i} id={id} childId={i} {...input} />;
        }
        // otherwise its a simple level chart data
        else {
          const ColIcon = icons[input.iconName] ?? icons.default;

          return (
            <section key={i} className="col col-with-chart">
              <ul className="flex font-bold items-center gap-2">
                <li>
                  <section className="icon-wrapper grid place-content-center">
                    <ColIcon fontSize="small" />
                  </section>
                </li>
                <li>{input.title}</li>
              </ul>
              <section className="chart">
                <RenderCharts id={id} childId={i} isTab={false} input={input} />
              </section>
            </section>
          );
        }
      })}
    </section>
  );
}

interface RenderChartsType {
  id: number;
  input: INPUT_CHART_DATA_DETAILS_TYPE;
  childId: number;
  tabId?: number;
  isTab: boolean;
}

interface FilterInputsType {
  key: string;
  value: string;
}

function RenderCharts({
  id,
  childId,
  tabId,
  isTab,
  input: { options, data, api, type, minWidth },
}: RenderChartsType) {
  const [searchInput, setSearchInput] = useState("");
  const [selectedFilterOption, setSelectedFilterOption] = useState("");
  const [filterInputs, setFilterInputs] = useState<FilterInputsType[]>([]);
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

          const currentFilterInputs: FilterInputsType[] = [];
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

interface RenderChartComponentType extends CHART_OPTIONS_TYPE {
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
}: RenderChartComponentType) {
  const style: CSSProperties = { minWidth };

  if (data) {
    if ("series" in data) {
      return (
        <>
          {type === CHART_TYPE.BASIC_BARS && (
            <section key={id} style={style} className="basic-bars">
              <BarChart data={[]} callback={() => {}} />
            </section>
          )}
          {type === CHART_TYPE.BASIC_HISTOGRAM && (
            <section key={id} style={style} className="basic-histogram">
              <HistogramChart data={[]} callback={() => {}} />
            </section>
          )}
          {type === CHART_TYPE.BASIC_DONUT && (
            <section key={id} style={style} className="basic-donut">
              <DonutChart
                label={options?.label ?? ""}
                callback={(selectedIndex: number) => {
                  return (
                    <section>
                      <ul>
                        <li>
                          <b>{data.series[selectedIndex].label}</b>
                        </li>
                        <li>{data.series[selectedIndex].value}</li>
                      </ul>
                    </section>
                  );
                }}
                data={data}
              />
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

interface RenderStatCardType {
  id: number;
  childId: number;
  stats: { [key: string]: StatCardDataType };
  api: API_DATA_TYPE;
  minWidth?: string;
}
function RenderStatCard({
  id,
  childId,
  stats,
  api,
  minWidth,
}: RenderStatCardType) {
  const dispatch = useRowsStore()[1];

  useInit(() => {
    apiHandler
      .GET(api)
      .then((data) => {
        dispatch({
          data: data as CHART_DATA_TYPE,
          parentId: id,
          childId: childId,
          type: ROWS_REDUCER_ACTIONS.SET_STAT_DATA,
        });
      })
      .catch(console.error);
  });

  const style: CSSProperties = {
    minWidth: minWidth,
  };

  return (
    <section style={style} className="stat-cards">
      {Object.keys(stats).map((s, i) => (
        <StatCard key={i} {...stats[s]}></StatCard>
      ))}
    </section>
  );
}
