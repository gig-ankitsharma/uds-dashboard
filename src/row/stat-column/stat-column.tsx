// @ts-ignore
import React, { FC, useCallback, useEffect, useMemo, useState } from "react";

import "./stat-column.css";

import { CHART_OPTIONS_TYPE, NetworkError } from "../../types";
import { addAlphaToHex } from "../../common";
import { icons } from "../../icons";
import {
  CHART_BASIC_INPUT_PROPS_DATA_TYPE,
  ROOT_STORE_DISPATCH_TYPE,
  ROOT_STORE_TYPE,
  TABULAR_CHART_RESPONSE_DATA_TYPE,
  fetchCol,
  isTabularChartResArrayType,
  setError,
  setLoading,
} from "../../reducer";
import {
  globalCommunicator,
  MAPPING_ROW_DATA_TYPE,
} from "../../inter-module-communicator";
import { LoadingTableShimmer } from "../row";
import { defaultColor } from "../../theme";
import { useDispatch, useSelector } from "react-redux";

interface STAT_CARD_DATA_TYPE {
  text: string;
  subText: string;
  iconName: string;
  color: string;
}

export interface STAT_CARD_INPUT_DATA_TYPE {
  [key: string]: STAT_CARD_DATA_TYPE;
}

// stat card mapper function
export type STAT_CARD_DATA_DYNAMIC_MAPPER = (
  data: TABULAR_CHART_RESPONSE_DATA_TYPE[],
) => Promise<STAT_CARD_INPUT_DATA_TYPE> | STAT_CARD_INPUT_DATA_TYPE;

interface STAT_CARD_INPUT_TYPE
  extends CHART_OPTIONS_TYPE,
    CHART_BASIC_INPUT_PROPS_DATA_TYPE {
  mappings?: MAPPING_ROW_DATA_TYPE | STAT_CARD_DATA_DYNAMIC_MAPPER;
}

interface STAT_CARD_TYPE {
  configKey: string;
}

function isStatCardDataDynamicMapper(
  obj: any,
): obj is STAT_CARD_DATA_DYNAMIC_MAPPER {
  // Check if obj is a function
  if (typeof obj !== "function") {
    return false;
  }

  // Check that the function takes exactly one parameter
  if (obj.length !== 1) {
    return false;
  }

  // Since we cannot execute the function to inspect its return type,
  // we rely on the fact that functions matching this structure are
  // considered valid for our purposes.

  return true;
}

export function StatCards({ configKey }: STAT_CARD_TYPE) {
  const dispatch = useDispatch<ROOT_STORE_DISPATCH_TYPE>();

  const curChartDataConfig = useSelector(
    (state: ROOT_STORE_TYPE) => state.grid.config[configKey],
  );
  const { data, loading, fetchDataStatus, error } = curChartDataConfig;

  const [normalizedStatData, setNormalizedStatData] =
    useState<STAT_CARD_INPUT_DATA_TYPE>();

  const mappings = useMemo(() => {
    const globalMapping = globalCommunicator.mappings;

    if (globalMapping && globalMapping[configKey]) {
      const curMappings = globalMapping[configKey];

      if (typeof curMappings === "function") {
        return globalMapping[configKey] as STAT_CARD_DATA_DYNAMIC_MAPPER;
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
        // TODO: provide support for BAR_CHART_RESPONSE_DATA_TYPE
        if (isTabularChartResArrayType(data)) {
          if (isStatCardDataDynamicMapper(mappings)) {
            const mappedData = await mappings(data);
            setNormalizedStatData(mappedData);
          } else {
            const curStatData: STAT_CARD_INPUT_DATA_TYPE = {};
            for (let i = 0; i < data.length; i++) {
              const { data: curResData } = data[i];

              if (curResData.length > 0) {
                const key =
                  curResData.length > 0
                    ? Object.keys(curResData[0])[0]
                    : "<invalid attribute>";
                const value = curResData.reduce(
                  (acc, cur) =>
                    acc +
                    (typeof cur.value === "number"
                      ? cur.value
                      : parseInt(cur.value)),
                  0,
                );

                curStatData[key] = {
                  text: value.toString(),
                  iconName: "",
                  subText: key,
                  color: "",
                };
              } else {
                curStatData[i] = {
                  text: "No Data",
                  iconName: "",
                  subText: "Modify the date range",
                  color: "",
                };
              }
            }

            if (mappings && typeof mappings === "object") {
              for (const key in mappings) {
                // only process the data for which mapping is specifed in the mapping details
                if (curStatData[key]) {
                  curStatData[key].iconName = mappings[key].icon ?? "default";
                  curStatData[key].subText =
                    mappings[key].value ?? "<empty text>";
                  curStatData[key].color = mappings[key].color ?? defaultColor;
                }
              }
            }

            setNormalizedStatData(curStatData);
          }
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
        fetchCol({
          configKey,
        }),
      );
    }
  }, [fetchDataStatus]);

  if (loading.show) {
    return (
      <section className="chart-wrapper">
        <ul>
          <li className="bg-white shadow-md">
            <LoadingTableShimmer size={1} />
          </li>
          <li className="bg-white shadow-md my-4">
            <LoadingTableShimmer size={1} />
          </li>
          <li className="bg-white shadow-md">
            <LoadingTableShimmer size={1} />
          </li>
        </ul>
      </section>
    );
  }

  if (error) {
    return (
      <section className="chart-wrapper">
        <section className="stat-card bg-white shadow-md p-4 flex items-center">
          <p>{error}</p>
        </section>
      </section>
    );
  }

  if (normalizedStatData) {
    return (
      <>
        {Object.keys(normalizedStatData).map((key) => {
          return <StatCard key={key} {...normalizedStatData[key]} />;
        })}
      </>
    );
  }
}

const StatCard: FC<STAT_CARD_DATA_TYPE> = ({
  color,
  text,
  subText,
  iconName,
}) => {
  const style = {};
  const StatIcon = icons[iconName] ?? icons.default;

  return (
    <section
      style={style}
      className="stat-card flex-grow bg-white shadow-md my-4"
    >
      <ul className="flex items-center">
        <section className="stat-color" style={{ background: color }}></section>
        <li className="w-full p-5">
          <ul className="flex justify-between">
            <li>
              <p
                className="text-3xl font-bold text-nowrap truncate w-40"
                title={text}
              >
                {text}
              </p>
              {subText && (
                <p
                  className="text-gray-400 text-nowrap truncate w-40"
                  title={subText}
                >
                  {subText}
                </p>
              )}
            </li>
            <li>
              <section
                className="size-14 flex justify-center items-center rounded-full"
                style={{ backgroundColor: addAlphaToHex(color, 20) }}
              >
                <StatIcon style={{ color }} />
              </section>
            </li>
          </ul>
        </li>
      </ul>
    </section>
  );
};
