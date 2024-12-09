// @ts-ignore
import React, { useEffect } from "react";
import { ArrowDropDown, ArrowDropUp, Cancel } from "@mui/icons-material";
import { useRef, useState } from "react";

import { useInit } from "../../hooks/useInit";
import { ON_CLICK_HTML_ELEMENT_TYPE } from "../../types/events";
import { KEY_VALUE_PAIR_TYPE } from "../../types";

interface SELECT_TYPE {
  dropdownOptions: KEY_VALUE_PAIR_TYPE[];
  onSelect: (data: KEY_VALUE_PAIR_TYPE[]) => void;
  options?: {
    selectedOptionKeys?: string[];
    isSearchable?: {
      enable: boolean;
      placeholder: string;
    };
    isMulti?: {
      enable: boolean;
    };
  };
}

interface LOCAL_MAINTAINED_DROPDOWN_OPTIONS_TYPE extends KEY_VALUE_PAIR_TYPE {
  selected: boolean;
}

const DEFAULT_SELECT_KEY = {
  key: "",
  value: "All",
};

export function Select({
  dropdownOptions,
  options: {
    selectedOptionKeys,
    isMulti,
    // TODO: implement search box to search in dropdown menu options
    // isSearchable,
  } = {},
  onSelect,
}: SELECT_TYPE) {
  const selectElemRef = useRef<HTMLElement>(null);
  const [showOptions, setShowOptions] = useState(false);
  const [localDropdownOptions, setlocalDropdownOptions] = useState<
    LOCAL_MAINTAINED_DROPDOWN_OPTIONS_TYPE[]
  >([]);
  const [selectedOptions, setSelectedOptions] = useState<KEY_VALUE_PAIR_TYPE[]>(
    [DEFAULT_SELECT_KEY],
  );

  useInit(() => {
    window.addEventListener("click", function (e) {
      if (
        selectElemRef.current &&
        selectElemRef.current.contains(e.target as Node)
      ) {
        // Clicked in box
      } else {
        setShowOptions(false);
      }
    });
  });

  useEffect(() => {
    const hashSelectedKeys = new Set(selectedOptionKeys);

    const nomalizedDropdownOptions: LOCAL_MAINTAINED_DROPDOWN_OPTIONS_TYPE[] =
      [];

    // if dropdown is multiple selection then we can select as many
    // as all the options else limit selection to only 1
    let selectCount = isMulti?.enable ? dropdownOptions.length : 1;
    const initialSelectedKeys: KEY_VALUE_PAIR_TYPE[] = [];
    for (let i = 0; i < dropdownOptions.length; i++) {
      const curOption = dropdownOptions[i];
      let curSelected = false;
      if (hashSelectedKeys.has(curOption.key) && selectCount > 0) {
        --selectCount;
        curSelected = true;
        initialSelectedKeys.push(curOption);
      }
      nomalizedDropdownOptions.push({
        ...curOption,
        selected: curSelected,
      });
    }

    // keep the selectedOptions as it is in case there are no
    // preselected values
    if (initialSelectedKeys.length > 1) setSelectedOptions(initialSelectedKeys);

    setlocalDropdownOptions(nomalizedDropdownOptions);
  }, [dropdownOptions, selectedOptionKeys]);

  const preOnSelect: ON_CLICK_HTML_ELEMENT_TYPE<HTMLUListElement> = (e) => {
    // the event propagation should not reach above the UL element
    e.stopPropagation();

    const curOptionElem = e.target as HTMLLIElement;

    const clickedIndex = curOptionElem.dataset.index;

    if (clickedIndex) {
      const clickedIndNumeric = parseInt(clickedIndex);
      const clickedDropdownOption = localDropdownOptions[clickedIndNumeric];

      if (clickedDropdownOption) {
        const localDropdownOptionsReplica = [...localDropdownOptions];
        localDropdownOptionsReplica[clickedIndNumeric].selected =
          !localDropdownOptionsReplica[clickedIndNumeric].selected;

        const selectedOptionsReplica = [...selectedOptions];

        if (localDropdownOptionsReplica[clickedIndNumeric].selected) {
          const curSelectedOption = {
            key: curOptionElem.dataset.key ?? "",
            value: curOptionElem.dataset.value ?? "",
          };

          if (isMulti?.enable) {
            // if there is nothing selected so far
            if (!selectedOptionsReplica[0].key) {
              // remove the default key and make space for the new one
              selectedOptionsReplica.pop();
            }

            selectedOptionsReplica.push(curSelectedOption);
          } else {
            // replace the first selected value as this is NOT a multi select
            // dropdown
            selectedOptionsReplica[0] = curSelectedOption;

            // close the dropdown upon selecting only one value
            // if the dropdown is NOT of multi option type
            setShowOptions(false);
          }
        } else {
          if (isMulti?.enable) {
            let deleteInd = 0;
            for (let i = 0; i < selectedOptionsReplica.length; i++) {
              if (
                selectedOptionsReplica[i].key ===
                localDropdownOptionsReplica[clickedIndNumeric].key
              ) {
                deleteInd = i;
                break;
              }
            }

            selectedOptionsReplica.splice(deleteInd, 1);

            // if there is nothing selected so far
            if (selectedOptionsReplica.length === 0) {
              // remove the default key and make space for the new one
              selectedOptionsReplica.push(DEFAULT_SELECT_KEY);
            }
          } else {
            // replace the first selected value as this is NOT a multi select
            // dropdown
            selectedOptionsReplica[0] = DEFAULT_SELECT_KEY;

            // close the dropdown upon selecting only one value
            // if the dropdown is NOT of multi option type
            setShowOptions(false);
          }
        }

        setSelectedOptions(selectedOptionsReplica);
        setlocalDropdownOptions(localDropdownOptionsReplica);

        if (onSelect) onSelect(selectedOptionsReplica);
      }
    }
  };

  return (
    <section
      ref={selectElemRef}
      className="select-box relative w-full py-2 border border-gray-300 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
      onClick={() => setShowOptions(true)}
    >
      <ul className="flex items-center justify-between">
        <li className="w-3/4">
          {isMulti && isMulti.enable && (
            <ul className="flex">
              <li className="px-4 text-sm truncate">
                {selectedOptions[0].value}
              </li>
              {selectedOptions.length > 1 && (
                <li className="px-2 text-sm bg-slate-500 rounded-lg text-white whitespace-nowrap">
                  +{selectedOptions.length - 1}
                </li>
              )}
            </ul>
          )}
          {!isMulti && (
            <label className="px-4 text-sm truncate">
              {selectedOptions[0].value}
            </label>
          )}
        </li>
        <li className="w-1/4">
          <ul className="flex items-center justify-end">
            {selectedOptions[0].key && (
              <li>
                <button
                  className="border-none bg-none focus:outline-none"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedOptions([DEFAULT_SELECT_KEY]);

                    setlocalDropdownOptions((curState) => {
                      const curStateReplica = [...curState];

                      for (const elem of curStateReplica) {
                        elem.selected = false;
                      }

                      return curStateReplica;
                    });

                    const localDropdownOptionsReplica = [
                      ...localDropdownOptions,
                    ];

                    setShowOptions(false);

                    if (onSelect) onSelect([DEFAULT_SELECT_KEY]);
                  }}
                >
                  <Cancel />
                </button>
              </li>
            )}
            <li className="pr-2">
              {showOptions && <ArrowDropUp />}
              {!showOptions && <ArrowDropDown />}
            </li>
          </ul>
        </li>
      </ul>
      {showOptions && (
        <ul
          className="w-full z-50 origin-top-right absolute border border-gray-300 right-0 mt-2 shadow-lg bg-white ring-1 ring-black ring-opacity-5 focus:outline-none"
          onClick={preOnSelect}
        >
          {localDropdownOptions.length > 0 &&
            localDropdownOptions.map((o, index) => (
              <li
                className={`${o.selected ? "selected" : ""} text-gray-700 block px-4 py-2 text-sm hover:bg-gray-100 truncate`}
                key={o.key}
                data-key={o.key}
                data-value={o.value}
                data-index={index}
                title={o.value}
              >
                <ul
                  className="flex items-center"
                  data-key={o.key}
                  data-value={o.value}
                  data-index={index}
                >
                  {isMulti?.enable && (
                    <li
                      className="mr-3"
                      data-key={o.key}
                      data-value={o.value}
                      data-index={index}
                    >
                      <input
                        type="checkbox"
                        name=""
                        readOnly
                        checked={o.selected}
                        data-key={o.key}
                        data-value={o.value}
                        data-index={index}
                      />
                    </li>
                  )}
                  <li
                    data-key={o.key}
                    data-value={o.value}
                    data-index={index}
                    className="truncate"
                  >
                    {o.value}
                  </li>
                </ul>
              </li>
            ))}

          {localDropdownOptions.length === 0 && (
            <li className="text-gray-700 block px-4 py-2 text-sm hover:bg-gray-100 truncate">
              No fitlers available
            </li>
          )}
        </ul>
      )}
    </section>
  );
}
