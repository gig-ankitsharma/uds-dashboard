// @ts-ignore
import React, {
  CSSProperties,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useDispatch, useSelector } from "react-redux";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import ArrowDropUpIcon from "@mui/icons-material/ArrowDropUp";

import "./table.css";

import {
  KEY_VALUE_PAIR_TYPE,
  NetworkError,
  SORT_DIRECTIONS,
  TRANSFORMED_TABLE_TBODY_DATA_TYPE,
  TRANSFORMED_TABLE_THEAD_DATA_TYPE,
} from "../types";
import { Input } from "../components/input/input";
import { Select } from "../components/select/select";
import {
  globalCommunicator,
  MAPPING_ROW_DATA_TYPE,
} from "../inter-module-communicator";
import {
  fetchCol,
  ROOT_STORE_DISPATCH_TYPE,
  ROOT_STORE_TYPE,
  setError,
  setLoading,
  TABULAR_CHART_RESPONSE_DATA_TYPE,
} from "../reducer";
import { LoadingTableShimmer } from "../row/row";
import { DynamicIconComponent } from "../icons";
import { ON_CLICK_HTML_ELEMENT_TYPE } from "../types/events";

// table col mapper function
export type TABLE_COL_DATA_DYNAMIC_MAPPER = (
  data: TRANSFORMED_TABLE_DATA_TYPE[],
) => Promise<TRANSFORMED_TABLE_DATA_TYPE> | TRANSFORMED_TABLE_DATA_TYPE;

interface FILTER_INPUTS_TYPE {
  key: string;
  value: string;
}

export interface TRANSFORMED_TABLE_DATA_TYPE {
  thead: TRANSFORMED_TABLE_THEAD_DATA_TYPE[];
  tbody: TRANSFORMED_TABLE_TBODY_DATA_TYPE[];
}

export const isTableColData = (
  obj: any,
): obj is TABLE_COL_DATA_DYNAMIC_MAPPER => {
  // Check if obj is a function
  if (typeof obj !== "function") {
    return false;
  }

  // Check that the function takes exactly one parameter (an array of TRANSFORMED_TABLE_DATA_TYPE)
  if (obj.length !== 1) {
    return false;
  }

  // Optionally check if the function returns the expected type
  // Note: Without calling the function, it's challenging to verify the exact return type,
  // so this is as precise as the type guard can get without execution.

  return true;
};

const tabularDataTransformer = (
  res: TABULAR_CHART_RESPONSE_DATA_TYPE,
): TRANSFORMED_TABLE_DATA_TYPE => {
  if (res.data.length > 0) {
    const allUniqueColKeys = new Set<string>();
    for (let i = 0; i < res.data.length; i++) {
      const keys = Object.keys(res.data[i]);

      // since not all the res.data array element will have the same set of keys
      // but we need to get all the keys accross the received data
      for (let j = 0; j < keys.length; j++) {
        allUniqueColKeys.add(keys[j]);
      }
    }

    const thead = Array.from(allUniqueColKeys).map((k) => ({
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
    return {
      tbody: [],
      thead: [],
    };
  }
};

const sortTableData = (
  data: TRANSFORMED_TABLE_DATA_TYPE,
  sortColumn: string,
  direction: SORT_DIRECTIONS,
): TRANSFORMED_TABLE_DATA_TYPE => {
  const compareValues = (a: string | number, b: string | number) => {
    if (typeof a === "string" && typeof b === "string") {
      return a.localeCompare(b, undefined, {
        sensitivity: "base",
      });
    } else {
      return (a as number) - (b as number);
    }
  };

  data.tbody.sort((a, b) => {
    if (a[sortColumn] && b[sortColumn]) {
      const val1 =
        typeof a[sortColumn].transformedVal === "string"
          ? a[sortColumn].transformedVal
          : "";
      const val2 =
        typeof b[sortColumn].transformedVal === "string"
          ? b[sortColumn].transformedVal
          : "";

      if (direction === SORT_DIRECTIONS.ASC) {
        return compareValues(
          val1 || (a[sortColumn].originalVal as string),
          val2 || (b[sortColumn].originalVal as string),
        );
      } else {
        return compareValues(
          val2 || (b[sortColumn].originalVal as string),
          val1 || (a[sortColumn].originalVal as string),
        );
      }
    }

    return 0;
  });
  return data;
};

interface TABLE_CHART_TYPE {
  style: CSSProperties;
  configKey: string;
}

export function TableChart({ style, configKey }: TABLE_CHART_TYPE) {
  const dispatch = useDispatch<ROOT_STORE_DISPATCH_TYPE>();

  const curChartDataConfig = useSelector(
    (state: ROOT_STORE_TYPE) => state.grid.config[configKey],
  );
  const { options, data, loading, fetchDataStatus, error } = curChartDataConfig;

  // assign correct type to data
  // because input -> data is of TABULAR_CHART_RESPONSE_DATA_TYPE[] | BAR_CHART_RESPONSE_DATA_TYPE[]
  const tableData = data as TABULAR_CHART_RESPONSE_DATA_TYPE[];

  const [sortColKey, setSortColKey] = useState<{
    key: string;
    direction: SORT_DIRECTIONS;
  }>({ key: "", direction: SORT_DIRECTIONS.ASC });
  const [searchInput, setSearchInput] = useState("");
  const [selectedFilterOption, setSelectedFilterOption] = useState<
    KEY_VALUE_PAIR_TYPE[]
  >([]);
  const [filterInputs, setFilterInputs] = useState<FILTER_INPUTS_TYPE[]>([]);
  const [normalizedTableData, setNormalizedTableData] =
    useState<TRANSFORMED_TABLE_DATA_TYPE>({
      tbody: [],
      thead: [],
    });

  const config = useSelector((state: ROOT_STORE_TYPE) => state.config);

  const onSortColClick: ON_CLICK_HTML_ELEMENT_TYPE<HTMLTableCellElement> = (
    e,
  ) => {
    const curHeader = e.currentTarget as HTMLTableCellElement;

    const sortColumn = curHeader.dataset.sortAttr as string;

    let direction = SORT_DIRECTIONS.ASC;
    if (sortColKey.key === sortColumn) {
      if (sortColKey.direction === SORT_DIRECTIONS.ASC) {
        direction = SORT_DIRECTIONS.DSC;
      } else {
        direction = SORT_DIRECTIONS.ASC;
      }
    }

    setSortColKey({ key: sortColumn, direction });

    const normalizedTableDataReplica = { ...normalizedTableData };
    const { tbody } = sortTableData(
      normalizedTableDataReplica,
      sortColumn,
      direction,
    );
    normalizedTableDataReplica.tbody = tbody;
    setNormalizedTableData(normalizedTableDataReplica);
  };

  const mappings = useMemo(() => {
    const globalMapping = globalCommunicator.mappings;

    if (globalMapping && globalMapping[configKey]) {
      const curMappings = globalMapping[configKey];

      if (typeof curMappings === "function") {
        return globalMapping[configKey] as TABLE_COL_DATA_DYNAMIC_MAPPER;
      } else {
        return globalMapping[configKey] as MAPPING_ROW_DATA_TYPE;
      }
    }

    return null;
  }, []);

  const fetchData = useCallback(async () => {
    if (data) {
      dispatch(
        setLoading({
          configKey,
          loading: true,
        }),
      );

      try {
        const normalizedTableData: TRANSFORMED_TABLE_DATA_TYPE = {
          tbody: [],
          thead: [],
        };

        const curTransformedTableData: TRANSFORMED_TABLE_DATA_TYPE[] = [];
        for (let i = 0; i < tableData.length; i++) {
          const transData = tabularDataTransformer(tableData[i]);
          curTransformedTableData.push(transData);
        }

        // check if its a dynamic mapper function
        if (typeof mappings === "function") {
          // TODO: create a type guard to check if the function is of
          // promise type or not
          if (isTableColData(mappings)) {
            const mappedTableData = await mappings(curTransformedTableData);
            if (mappedTableData.tbody && mappedTableData.thead) {
              normalizedTableData.thead = mappedTableData.thead;
              normalizedTableData.tbody = mappedTableData.tbody;
            }
          }
        }
        // its a static mapping
        else {
          if (mappings) {
            // for static mapping only one aggregation data (i.e. first aggregation) will be processed
            // for processing multiple aggregations use dynamic mapping function
            for (const curThead of curTransformedTableData[0].thead) {
              const mappingData = mappings[curThead.key];
              if (mappingData && mappingData.value) {
                curThead.mappedKey = mappingData.value;
              }
            }
          }

          normalizedTableData.thead = curTransformedTableData[0].thead;
          normalizedTableData.tbody = curTransformedTableData[0].tbody;
        }

        if (normalizedTableData.thead && normalizedTableData.tbody) {
          if (options?.filter?.enable) {
            const { attr, mappings } = options.filter;

            const filterMenuOptions = new Set<string>();
            for (const curTableRowData of normalizedTableData.tbody) {
              const menuKey = curTableRowData[attr];
              if (menuKey) filterMenuOptions.add(menuKey.originalVal as string);
            }

            const currentFilterInputs: FILTER_INPUTS_TYPE[] = [];
            filterMenuOptions.forEach((v) =>
              currentFilterInputs.push({ key: v, value: v }),
            );

            if (mappings) {
              for (const filterOption of currentFilterInputs) {
                if (mappings[filterOption.key]) {
                  filterOption.value = mappings[filterOption.key];
                }
              }
            }

            setFilterInputs(currentFilterInputs);
          }

          if (normalizedTableData.thead.length > 0) {
            const sortColumn = options?.sortAttr
              ? options.sortAttr
              : normalizedTableData.thead[0].key;

            setSortColKey({ key: sortColumn, direction: SORT_DIRECTIONS.DSC });

            const { tbody } = sortTableData(
              normalizedTableData,
              sortColumn,
              SORT_DIRECTIONS.DSC,
            );
            normalizedTableData.tbody = tbody;
          }

          setNormalizedTableData({ ...normalizedTableData });
        }
      } catch (e) {
        if (e instanceof NetworkError) {
          dispatch(
            setError({
              configKey,
              errMsg: `Network error with status: ${e.statusCode}`,
            }),
          );
        } else if (e instanceof Error) {
          dispatch(
            setError({
              configKey,
              errMsg: `General error: ${e.message}`,
            }),
          );
        } else {
          dispatch(
            setError({
              configKey,
              errMsg: "Unknown error occurred",
            }),
          );
        }
      }

      dispatch(
        setLoading({
          configKey,
          loading: false,
        }),
      );
    }
  }, [data]);

  useEffect(() => {
    fetchData();
  }, [data]);

  useEffect(() => {
    if (fetchDataStatus) {
      dispatch(
        // TODO - fix the type in the reducer
        // @ts-ignore
        fetchCol({
          configKey,
        }),
      );
    }
  }, [fetchDataStatus]);

  if (loading.show) {
    return (
      <section className="chart-wrapper">
        <LoadingTableShimmer />
      </section>
    );
  }

  if (error) {
    return (
      <section className="chart-wrapper">
        <p>{error}</p>
      </section>
    );
  }

  if (
    normalizedTableData.thead.length > 0 &&
    normalizedTableData.tbody.length > 0
  ) {
    const { tbody, thead } = normalizedTableData;
    let curTableRows = tbody;

    if (options) {
      const { search, filter } = options;

      if (filter && filter.enable) {
        // some filters are selected and first elem key is actually an option
        // and not a placeholder key
        if (selectedFilterOption.length > 0 && selectedFilterOption[0].key) {
          curTableRows = curTableRows.filter((curTbody) => {
            if (curTbody[filter.attr]) {
              for (let j = 0; j < selectedFilterOption.length; j++) {
                if (
                  selectedFilterOption[j].key ===
                  curTbody[filter.attr].originalVal
                ) {
                  return true;
                }
              }
            }

            return false;
          });
        }
      }

      if (search && search.enable && searchInput.trim()) {
        const seachedText = searchInput.toLowerCase();

        curTableRows = curTableRows.filter((curTbody) => {
          let rowTextOriginal = "";
          let rowTextTransformed = "";

          for (const key in curTbody) {
            rowTextOriginal += curTbody[key].originalVal;

            if (
              typeof curTbody[key].transformedVal === "string" ||
              typeof curTbody[key].transformedVal === "number"
            ) {
              rowTextTransformed += curTbody[key].transformedVal;
            }
          }

          rowTextOriginal = rowTextOriginal.toLowerCase();
          rowTextTransformed = rowTextTransformed.toLowerCase();

          return (
            rowTextOriginal.indexOf(seachedText) > -1 ||
            rowTextTransformed.indexOf(seachedText) > -1
          );
        });
      }
    }

    const rows = curTableRows.map((tb, i) => (
      <TableRow key={i} keyId={i.toString()} thead={thead} tb={tb} />
    ));

    const optionsFilterOrSearch = options && (options.filter || options.search);

    return (
      <section
        style={style}
        className="basic-table chart-wrapper flex flex-col pt-2"
      >
        {optionsFilterOrSearch && (
          <section className="options pb-4">
            <ul className="flex justify-between">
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
                      },
                    }}
                    onSelect={(curSelectedValues) => {
                      setSelectedFilterOption(curSelectedValues);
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
                  <th
                    className="py-3 px-4 text-left"
                    key={th.key}
                    data-sort-attr={th.key}
                    onClick={onSortColClick}
                  >
                    <ul className="flex">
                      <li>{th.mappedKey || th.key}</li>
                      <li>
                        {sortColKey.key === th.key && (
                          <>
                            {sortColKey.direction === SORT_DIRECTIONS.ASC && (
                              <ArrowDropUpIcon />
                            )}
                            {sortColKey.direction === SORT_DIRECTIONS.DSC && (
                              <ArrowDropDownIcon />
                            )}
                          </>
                        )}
                        {sortColKey.key != th.key && (
                          <section className="w-4 opacity-0">
                            <ArrowDropDownIcon />
                          </section>
                        )}
                      </li>
                    </ul>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="text-gray-600 text-sm font-light">
              {rows.length === 0 && (
                <tr className="border-none">
                  <td colSpan={thead.length}>
                    <ul className="text-center">
                      {/* <li className="flex justify-center">
                        <DynamicIconComponent
                          iconName={config.options.noDataIcon}
                          iconSize={"200px"}
                        />
                      </li> */}
                      <li className="p-4">
                        <b className="ml-3"> No Data matching any filters...</b>
                      </li>
                    </ul>
                  </td>
                </tr>
              )}
              {rows.length > 0 && rows}
            </tbody>
          </table>
        </section>
      </section>
    );
  } else {
    return (
      <section className="basic-table chart-wrapper py-8 flex items-center justify-center">
        <ul>
          {/* <li className="flex justify-center">
            <DynamicIconComponent
              iconName={config.options.noDataIcon}
              iconSize={"200px"}
            />
          </li> */}
          <li className="text-center">
            <b className="font-medium">No Data to Display</b>
          </li>
        </ul>
      </section>
    );
  }
}

interface TABLE_COL_DATA_TYPE {
  keyId: string;
  ColValue?: string | (() => JSX.Element);
  originalVal: string;
}

function TableCol({ keyId, ColValue, originalVal }: TABLE_COL_DATA_TYPE) {
  // if a custom value for column is truthy or is available
  if (ColValue) {
    if (typeof ColValue === "string") {
      return (
        <td
          className="py-3 px-6 text-left column-name-wrapper"
          key={keyId}
          title={ColValue}
        >
          <span>{ColValue}</span>
        </td>
      );
    }
    // if the column data is passed directly as react element
    else {
      return <ColValue key={keyId} />;
    }
  }

  // for non transformed columns
  return (
    <td
      className="py-3 px-6 text-left column-name-wrapper"
      key={keyId}
      title={originalVal}
    >
      <span>{originalVal}</span>
    </td>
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
        if (tb[th.key]) {
          return (
            <TableCol
              key={`${tb[th.key].originalVal}-${keyId}-${j}`}
              ColValue={tb[th.key].transformedVal}
              keyId={`${tb[th.key].originalVal}-${keyId}-${j}`}
              originalVal={`${tb[th.key].originalVal}`}
            />
          );
        } else {
          return (
            <TableCol
              key={`${keyId}-${j}`}
              keyId={`${keyId}-${j}`}
              originalVal={`<Data not available>`}
            />
          );
        }
      })}
    </tr>
  );
}
