// @ts-ignore
import React, { useEffect } from "react";
import { ArrowDropDown, ArrowDropUp, Cancel } from "@mui/icons-material";
import { useRef, useState } from "react";
import { useInit } from "../../hooks/useInit";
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
}) {
  const selectElemRef = useRef(null);
  const [showOptions, setShowOptions] = useState(false);
  const [localDropdownOptions, setlocalDropdownOptions] = useState([]);
  const [selectedOptions, setSelectedOptions] = useState([DEFAULT_SELECT_KEY]);
  useInit(() => {
    window.addEventListener("click", function (e) {
      if (selectElemRef.current && selectElemRef.current.contains(e.target)) {
        // Clicked in box
      } else {
        setShowOptions(false);
      }
    });
  });
  useEffect(() => {
    const hashSelectedKeys = new Set(selectedOptionKeys);
    const nomalizedDropdownOptions = [];
    // if dropdown is multiple selection then we can select as many
    // as all the options else limit selection to only 1
    let selectCount = (
      isMulti === null || isMulti === void 0 ? void 0 : isMulti.enable
    )
      ? dropdownOptions.length
      : 1;
    const initialSelectedKeys = [];
    for (let i = 0; i < dropdownOptions.length; i++) {
      const curOption = dropdownOptions[i];
      let curSelected = false;
      if (hashSelectedKeys.has(curOption.key) && selectCount > 0) {
        --selectCount;
        curSelected = true;
        initialSelectedKeys.push(curOption);
      }
      nomalizedDropdownOptions.push(
        Object.assign(Object.assign({}, curOption), { selected: curSelected }),
      );
    }
    // keep the selectedOptions as it is in case there are no
    // preselected values
    if (initialSelectedKeys.length > 1) setSelectedOptions(initialSelectedKeys);
    setlocalDropdownOptions(nomalizedDropdownOptions);
  }, [dropdownOptions, selectedOptionKeys]);
  const preOnSelect = (e) => {
    var _a, _b;
    // the event propagation should not reach above the UL element
    e.stopPropagation();
    const curOptionElem = e.target;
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
            key:
              (_a = curOptionElem.dataset.key) !== null && _a !== void 0
                ? _a
                : "",
            value:
              (_b = curOptionElem.dataset.value) !== null && _b !== void 0
                ? _b
                : "",
          };
          if (
            isMulti === null || isMulti === void 0 ? void 0 : isMulti.enable
          ) {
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
          if (
            isMulti === null || isMulti === void 0 ? void 0 : isMulti.enable
          ) {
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
  return React.createElement(
    "section",
    {
      ref: selectElemRef,
      className:
        "select-box relative w-full py-2 border border-gray-300 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500",
      onClick: () => setShowOptions(true),
    },
    React.createElement(
      "ul",
      { className: "flex items-center justify-between" },
      React.createElement(
        "li",
        { className: "w-3/4" },
        isMulti &&
          isMulti.enable &&
          React.createElement(
            "ul",
            { className: "flex" },
            React.createElement(
              "li",
              { className: "px-4 text-sm truncate" },
              selectedOptions[0].value,
            ),
            selectedOptions.length > 1 &&
              React.createElement(
                "li",
                {
                  className:
                    "px-2 text-sm bg-slate-500 rounded-lg text-white whitespace-nowrap",
                },
                "+",
                selectedOptions.length - 1,
              ),
          ),
        !isMulti &&
          React.createElement(
            "label",
            { className: "px-4 text-sm truncate" },
            selectedOptions[0].value,
          ),
      ),
      React.createElement(
        "li",
        { className: "w-1/4" },
        React.createElement(
          "ul",
          { className: "flex items-center justify-end" },
          selectedOptions[0].key &&
            React.createElement(
              "li",
              null,
              React.createElement(
                "button",
                {
                  className: "border-none bg-none focus:outline-none",
                  onClick: (e) => {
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
                  },
                },
                React.createElement(Cancel, null),
              ),
            ),
          React.createElement(
            "li",
            { className: "pr-2" },
            showOptions && React.createElement(ArrowDropUp, null),
            !showOptions && React.createElement(ArrowDropDown, null),
          ),
        ),
      ),
    ),
    showOptions &&
      React.createElement(
        "ul",
        {
          className:
            "w-full z-50 origin-top-right absolute border border-gray-300 right-0 mt-2 shadow-lg bg-white ring-1 ring-black ring-opacity-5 focus:outline-none",
          onClick: preOnSelect,
        },
        localDropdownOptions.length > 0 &&
          localDropdownOptions.map((o, index) =>
            React.createElement(
              "li",
              {
                className: `${o.selected ? "selected" : ""} text-gray-700 block px-4 py-2 text-sm hover:bg-gray-100 truncate`,
                key: o.key,
                "data-key": o.key,
                "data-value": o.value,
                "data-index": index,
                title: o.value,
              },
              React.createElement(
                "ul",
                {
                  className: "flex items-center",
                  "data-key": o.key,
                  "data-value": o.value,
                  "data-index": index,
                },
                (isMulti === null || isMulti === void 0
                  ? void 0
                  : isMulti.enable) &&
                  React.createElement(
                    "li",
                    {
                      className: "mr-3",
                      "data-key": o.key,
                      "data-value": o.value,
                      "data-index": index,
                    },
                    React.createElement("input", {
                      type: "checkbox",
                      name: "",
                      readOnly: true,
                      checked: o.selected,
                      "data-key": o.key,
                      "data-value": o.value,
                      "data-index": index,
                    }),
                  ),
                React.createElement(
                  "li",
                  {
                    "data-key": o.key,
                    "data-value": o.value,
                    "data-index": index,
                    className: "truncate",
                  },
                  o.value,
                ),
              ),
            ),
          ),
        localDropdownOptions.length === 0 &&
          React.createElement(
            "li",
            {
              className:
                "text-gray-700 block px-4 py-2 text-sm hover:bg-gray-100 truncate",
            },
            "No fitlers available",
          ),
      ),
  );
}
