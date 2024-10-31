// @ts-ignore
import React from "react";
// import { ArrowDropDown, ArrowDropUp, Cancel } from "@mui/icons-material";
import { useRef, useState } from "react";

import { useInit } from "../../hooks/useInit";
import { ON_CLICK_HTML_ELEMENT_TYPE } from "../../types/events";

interface OUTPUT_ON_SELECT_TYPE {
  key: string;
  value: string;
}

interface SELECT_TYPE {
  dropdownOptions: {
    key: string;
    value: string;
  }[];
  onSelect?: (data: OUTPUT_ON_SELECT_TYPE) => void;
  options?: {
    initialFilterOptionKey?: string;
    isSearchable?: {
      enable: boolean;
      placeholder: string;
    };
    isMulti?: {
      enable: boolean;
      multiSelectedOptionKeys: string[];
    };
  };
}

export function Select({
  dropdownOptions,
  options: {
    initialFilterOptionKey,
    isMulti,
    // TODO: implement search box to search in dropdown menu options
    // isSearchable,
  } = {},
  onSelect,
}: SELECT_TYPE) {
  const selectElemRef = useRef<HTMLElement>(null);
  const [showOptions, setShowOptions] = useState(false);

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

  const initialSelectedOption = [
    {
      key: "",
      value: "Select",
    },
  ];

  if (isMulti?.enable) {
  } else {
    if (initialFilterOptionKey) {
      const curSelectedOption = dropdownOptions.find(
        (o) => o.key === initialFilterOptionKey,
      );

      if (curSelectedOption) {
        initialSelectedOption[0].key = curSelectedOption.key;
        initialSelectedOption[0].value = curSelectedOption.value;
      }
    }
  }

  const [selectedOptions, setSelectedOptions] = useState(initialSelectedOption);

  const preOnSelect: ON_CLICK_HTML_ELEMENT_TYPE<HTMLUListElement> = (e) => {
    // the event propagation should not reach above the UL element
    e.stopPropagation();

    const curOptionElem = e.target as HTMLLIElement;
    const curSelectedOption = {
      key: curOptionElem.dataset.key ?? "",
      value: curOptionElem.innerText ?? "",
    };

    const selectedOptionsReplica = [...selectedOptions];

    if (isMulti?.enable) {
      // if there is nothing selected so far
      if (!selectedOptionsReplica[0].key) {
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

    setSelectedOptions(selectedOptionsReplica);

    if (onSelect) onSelect(curSelectedOption);
  };

  return (
    <section
      ref={selectElemRef}
      className="relative w-full py-2 border border-gray-300 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
                <li className="px-4 text-sm bg-slate-500 rounded-lg text-white whitespace-nowrap">
                  +{selectedOptions.length - 1} more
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
                    setSelectedOptions(initialSelectedOption);
                    setShowOptions(false);
                  }}
                >
                  icon
                  {/* <Cancel /> */}
                </button>
              </li>
            )}
            {/* <li className="pr-2">
              {showOptions && <ArrowDropUp />}
              {!showOptions && <ArrowDropDown />}
            </li> */}
          </ul>
        </li>
      </ul>
      {showOptions && (
        <ul
          className="w-full z-50 origin-top-right absolute border border-gray-300 right-0 mt-2 shadow-lg bg-white ring-1 ring-black ring-opacity-5 focus:outline-none"
          onClick={preOnSelect}
        >
          {dropdownOptions.map((o) => (
            <li
              className={`${initialFilterOptionKey === o.key ? "selected" : ""} text-gray-700 block px-4 py-2 text-sm hover:bg-gray-100 truncate`}
              key={o.key}
              data-key={o.key}
              title={o.value}
            >
              {o.value}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
