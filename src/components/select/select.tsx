import { ArrowDropDown, ArrowDropUp, Cancel } from "@mui/icons-material";
import { useRef, useState } from "react";

import { useInit } from "../../hooks/useInit";

interface SELECT_TYPE {
  dropdownOptions: {
    key: string;
    value: string;
  }[];
  onSelect: (e: React.MouseEvent<HTMLUListElement>) => void;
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
  options: { initialFilterOptionKey, isMulti, isSearchable } = {},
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

  return (
    <section
      ref={selectElemRef}
      className="relative px-4 py-2 border border-gray-300 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
      onClick={(e) => setShowOptions(true)}
    >
      <ul className="flex">
        <li>
          {isMulti && (
            <ul>
              {selectedOptions.map((o) => (
                <li>{o.value}</li>
              ))}
            </ul>
          )}
          {!isMulti && <ul>{selectedOptions[0].value}</ul>}
        </li>
        <li>
          <ul className="flex">
            {selectedOptions.length > 1 && (
              <li>
                <button
                  className="border-none bg-none focus:outline-none"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedOptions(initialSelectedOption);
                    setShowOptions(false);
                  }}
                >
                  <Cancel />
                </button>
              </li>
            )}
            <li>
              {showOptions && <ArrowDropUp />}
              {!showOptions && <ArrowDropDown />}
            </li>
          </ul>
        </li>
      </ul>
      {showOptions && (
        <ul
          className="origin-top-right absolute border border-gray-300 right-0 mt-2 w-56 shadow-lg bg-white ring-1 ring-black ring-opacity-5 focus:outline-none"
          onClick={onSelect}
        >
          {dropdownOptions.map((o) => (
            <li
              className={`${initialFilterOptionKey === o.key ? "selected" : ""} text-gray-700 block px-4 py-2 text-sm hover:bg-gray-100`}
              key={o.key}
              value={o.key}
            >
              {o.value}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
