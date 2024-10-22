import { CSSProperties, useState } from "react";

import "./table.css";

import { TABLE_DATA_TYPE } from "../data-fetch-layer";
import { CHART_OPTIONS_TYPE } from "../types";
import { Input } from "../components/input/input";
import { Select } from "../components/select/select";
import { useInit } from "../hooks/useInit";

interface TABLE_INPUT_TYPE extends CHART_OPTIONS_TYPE {
  data: TABLE_DATA_TYPE;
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

export function TableChart({ id, style, input }: TABLE_CHART_TYPE) {
  const {
    options,
    data: { thead, tbody },
  } = input;

  const [searchInput, setSearchInput] = useState("");
  const [selectedFilterOption, setSelectedFilterOption] = useState("");
  const [filterInputs, setFilterInputs] = useState<FILTER_INPUTS_TYPE[]>([]);

  useInit(() => {
    if (options?.filter?.enable && thead && tbody) {
      const filterMenuOptions = new Set<string>();
      for (const curTableRowData of tbody) {
        filterMenuOptions.add(curTableRowData[options.filter.attr]);
      }

      const currentFilterInputs: FILTER_INPUTS_TYPE[] = [];
      filterMenuOptions.forEach((v) =>
        currentFilterInputs.push({ key: v, value: v }),
      );

      setFilterInputs(currentFilterInputs);
    }
  });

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
        <tr className="border-b border-gray-100 hover:bg-gray-50" key={i}>
          {thead.map((th) => (
            <td
              className="py-3 px-6 text-left column-name-wrapper"
              key={tb[th.key]}
              title={tb[th.key]}
            >
              <span className="whitespace-nowrap truncate">{tb[th.key]}</span>
            </td>
          ))}
        </tr>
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
    return (
      <section className="chart-wrapper">
        <p>Invalid Bar chart configuration</p>
      </section>
    );
  }
}
