// @ts-ignore
import React, { CSSProperties, useState } from "react";

import "./table.css";

import {
  CHART_OPTIONS_TYPE,
  NetworkError,
  TRANSFORMED_TABLE_TBODY_DATA_TYPE,
  TRANSFORMED_TABLE_THEAD_DATA_TYPE,
} from "../types";
import { Input } from "../components/input/input";
import { Select } from "../components/select/select";
import { useInit } from "../hooks/useInit";
import { CHART_DATA_TYPE } from "../data-fetch-layer";
import {
  MAPPING_ROW_DATA_TYPE,
  TAB_MAPPPING_ROW_DATA_TYPE,
} from "../inter-module-communicator";
import {
  BAR_CHART_RESPONSE_DATA_TYPE,
  TABULAR_CHART_RESPONSE_DATA_TYPE,
} from "../reducer";

interface TABLE_INPUT_TYPE extends CHART_OPTIONS_TYPE {
  data: TABULAR_CHART_RESPONSE_DATA_TYPE[] | BAR_CHART_RESPONSE_DATA_TYPE[];
  mappings?: (MAPPING_ROW_DATA_TYPE[] | TAB_MAPPPING_ROW_DATA_TYPE)[];
}

interface TABLE_CHART_TYPE {
  id: number;
  input: TABLE_INPUT_TYPE;
  style: CSSProperties;
}

interface FILTER_INPUTS_TYPE {
  key: string;
  value: string;
}

export interface TRANSFORMED_TABLE_DATA_TYPE {
  thead: TRANSFORMED_TABLE_THEAD_DATA_TYPE[];
  tbody: TRANSFORMED_TABLE_TBODY_DATA_TYPE[];
}

const DEFAULT_TABLE_DATA_STATE = {
  tbody: [],
  thead: [],
};
const tabularDataTransformer = (
  res: CHART_DATA_TYPE,
): TRANSFORMED_TABLE_DATA_TYPE => {
  if (res.data.length > 0) {
    const thead = Object.keys(res.data[0]).map((k) => ({
      key: k,
      mappedKey: "",
    }));
    const tbody = res.data.map((d) => {
      const curTableRowData: Record<
        string,
        { originalVal: string; transformedVal: string }
      > = {};
      for (const k in d) {
        curTableRowData[k] = {
          originalVal: d[k] as string,
          transformedVal: "",
        };
      }

      return curTableRowData;
    });

    return {
      tbody,
      thead,
    };
  } else {
    return DEFAULT_TABLE_DATA_STATE;
  }
};

export function TableChart({ id, style, input }: TABLE_CHART_TYPE) {
  const { options, data } = input;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [selectedFilterOption] = useState("");
  const [filterInputs, setFilterInputs] = useState<FILTER_INPUTS_TYPE[]>([]);

  const [normalizedTableData, setNormalizedTableData] =
    useState<TRANSFORMED_TABLE_DATA_TYPE>(DEFAULT_TABLE_DATA_STATE);

  useInit(async () => {
    try {
      const curTransformedTableData = tabularDataTransformer(data);

      if (curTransformedTableData.thead && curTransformedTableData.tbody) {
        if (options?.filter?.enable) {
          const filterMenuOptions = new Set<string>();
          for (const curTableRowData of curTransformedTableData.tbody) {
            filterMenuOptions.add(
              curTableRowData[options.filter.attr].originalVal,
            );
          }

          const currentFilterInputs: FILTER_INPUTS_TYPE[] = [];
          filterMenuOptions.forEach((v) =>
            currentFilterInputs.push({ key: v, value: v }),
          );

          setFilterInputs(currentFilterInputs);
        }

        if (mappings) {
          // check if its a dynamic mapper function
          if (typeof mappings === "function") {
            // create a type guard to check if the function is of
            // promise type or not
            const mappedTableData = await mappings(curTransformedTableData);

            if (mappedTableData.tbody && mappedTableData.thead) {
              curTransformedTableData.tbody = mappedTableData.tbody;
              curTransformedTableData.thead = mappedTableData.thead;
            }
          }
          // its a static mapping
          else {
            for (const curThead of curTransformedTableData.thead) {
              const mappingData = mappings[curThead.key];
              if (mappingData && mappingData.value) {
                curThead.mappedKey = mappingData.value;
              }
            }
          }
        }

        setNormalizedTableData({ ...curTransformedTableData });
      }
    } catch (e) {
      if (e instanceof NetworkError) {
        setError(`Network error with status: ${e.statusCode}`);
      } else if (e instanceof Error) {
        setError(`General error: ${e.message}`);
      } else {
        setError("Unknown error occurred");
      }
    }
    setLoading(false);
  });

  if (
    normalizedTableData.thead.length > 0 &&
    normalizedTableData.tbody.length > 0
  ) {
    const { tbody, thead } = normalizedTableData;
    const curTableRows = tbody
      .filter((curTbody) => {
        if (!options) return true;

        if (!selectedFilterOption) return true;

        const { search, filter } = options;
        if (search && filter) {
          return (
            curTbody[search.attr].originalVal
              .toLowerCase()
              .indexOf(searchInput.toLowerCase()) > -1 &&
            curTbody[filter.attr].originalVal === selectedFilterOption
          );
        } else {
          return true;
        }
      })
      .map((tb, i) => (
        <TableRow key={i} keyId={i.toString()} thead={thead} tb={tb} />
      ));

    return (
      <section
        key={id}
        style={style}
        className="basic-table chart-wrapper flex flex-col"
      >
        {options && (
          <section className="options">
            <ul className="flex justify-between py-3">
              <li className="w-60">
                {options.search && options.search.enable && (
                  <Input
                    callback={(e) => setSearchInput(e.currentTarget.value)}
                  />
                )}
              </li>
              <li className="w-60">
                {options.filter && options.filter.enable && (
                  <Select
                    dropdownOptions={filterInputs}
                    options={{
                      isMulti: {
                        enable: true,
                        multiSelectedOptionKeys: [],
                      },
                    }}
                  />
                )}
              </li>
            </ul>
          </section>
        )}

        <section className="chart table-chart flex-grow overflow-x-auto border border-gray-100">
          <table className="min-w-full bg-white table-auto">
            <thead className="sticky top-0 z-10">
              <tr className="bg-gray-100 text-gray-600 text-sm leading-normal">
                {thead.map((th) => (
                  <th className="py-3 px-4 text-left" key={th.key}>
                    {th.mappedKey || th.key}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="text-gray-600 text-sm font-light">
              {curTableRows.length === 0 && (
                <tr className="border-b border-gray-100 hover:bg-gray-200">
                  <td colSpan={thead.length}>
                    No Data matching any filters...
                  </td>
                </tr>
              )}
              {curTableRows.length > 0 && curTableRows}
            </tbody>
          </table>
        </section>
      </section>
    );
  } else {
    if (loading) {
      return <LoadingTableShimmer />;
    }

    if (error) {
      return (
        <section className="chart-wrapper">
          <p>{error}</p>
        </section>
      );
    }
    return (
      <section className="chart-wrapper">
        <p>Invalid Bar chart configuration</p>
      </section>
    );
  }
}

interface TABLE_COL_DATA_TYPE {
  keyId: string;
  RowValue: string | (() => JSX.Element);
  th: TRANSFORMED_TABLE_THEAD_DATA_TYPE;
  tb: TRANSFORMED_TABLE_TBODY_DATA_TYPE;
}

function TableCol({ keyId, RowValue, th, tb }: TABLE_COL_DATA_TYPE) {
  return (
    <>
      {!RowValue && (
        <td
          className="py-3 px-6 text-left column-name-wrapper"
          key={keyId}
          title={tb[th.key].originalVal}
        >
          <span>{tb[th.key].originalVal}</span>
        </td>
      )}
      {typeof RowValue === "string" && RowValue && (
        <td
          className="py-3 px-6 text-left column-name-wrapper"
          key={keyId}
          title={tb[th.key].originalVal}
        >
          <span>{RowValue}</span>
        </td>
      )}
      {typeof RowValue != "string" && <RowValue key={keyId} />}
    </>
  );
}

interface TABLE_ROW_DATA_TYPE {
  keyId: string;
  thead: TRANSFORMED_TABLE_THEAD_DATA_TYPE[];
  tb: TRANSFORMED_TABLE_TBODY_DATA_TYPE;
}

function TableRow({ keyId, thead, tb }: TABLE_ROW_DATA_TYPE) {
  return (
    <tr className="border-b border-gray-100 hover:bg-gray-50" key={keyId}>
      {thead.map((th, j) => {
        // TODO: fix the unique key issue
        return (
          <TableCol
            key={`${tb[th.key].originalVal}-${keyId}-${j}`}
            RowValue={tb[th.key].transformedVal}
            keyId={`${tb[th.key].originalVal}-${keyId}-${j}`}
            th={th}
            tb={tb}
          />
        );
      })}
    </tr>
  );
}

function LoadingTableShimmer() {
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
        <tbody>
          <tr>
            <td className="bg-gray-200 h-10 w-full p-4"></td>
            <td className="bg-gray-200 h-10 w-full p-4"></td>
            <td className="bg-gray-200 h-10 w-full p-4"></td>
          </tr>
          <tr>
            <td className="bg-gray-200 h-10 w-full p-4"></td>
            <td className="bg-gray-200 h-10 w-full p-4"></td>
            <td className="bg-gray-200 h-10 w-full p-4"></td>
          </tr>
        </tbody>
      </table>
    </section>
  );
}
