// @ts-ignore
import React, { FC, useCallback, useEffect, useMemo, useState } from "react";

import "./stat-column.css";

import { NetworkError } from "../../types";
import { addAlphaToHex } from "../../common";
import { DynamicIconComponent } from "../../icons";
import {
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
import { useDispatch, useSelector } from "react-redux";
import { getColor } from "../../charts";

interface STAT_CARD_DATA_TYPE {
  text: string;
  subText: string;
  iconName: string;
  color: string;
  helpText?: string;
}

export interface STAT_CARD_INPUT_DATA_TYPE {
  [key: string]: STAT_CARD_DATA_TYPE;
}

// stat card mapper function
export type STAT_CARD_DATA_DYNAMIC_MAPPER = (
  data: TABULAR_CHART_RESPONSE_DATA_TYPE[],
) => Promise<STAT_CARD_INPUT_DATA_TYPE> | STAT_CARD_INPUT_DATA_TYPE;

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
                const curVal = curResData[0] && curResData[0].value;
                const key = (i + 1).toString();

                let value = "0";
                if (typeof curVal === "number") {
                  value = curVal.toString();
                }

                if (typeof curVal === "string") {
                  value = curVal;
                }

                curStatData[key] = {
                  text: value,
                  iconName: "",
                  subText: key,
                  color: getColor(i),
                };
              } else {
                curStatData[i] = {
                  text: "No Data to Display",
                  iconName: "",
                  subText: "Modify the date range",
                  color: getColor(i),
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
                  curStatData[key].color =
                    mappings[key].color ?? curStatData[key].color;
                  curStatData[key].helpText = mappings[key].helpText;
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
      <section className="chart-wrapper h-full">
        <ul className="flex flex-col flex-grow h-full">
          <li className="bg-white shadow-md flex-grow">
            <LoadingTableShimmer needHeader={false} />
          </li>
          <li className="bg-white shadow-md flex-grow my-4">
            <LoadingTableShimmer needHeader={false} />
          </li>
          <li className="bg-white shadow-md flex-grow">
            <LoadingTableShimmer needHeader={false} />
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
  helpText,
}) => {
  const style = {};

  return (
    <section
      style={style}
      className="stat-card flex-grow bg-white shadow-md first:mt-0 last:mb-0 mt-5"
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
                  className="text-gray-400 text-nowrap truncate w-40 flex"
                  title={subText}
                >
                  <span>{subText}</span>
                  {helpText && (
                    <span title={helpText} className="ml-2">
                      <DynamicIconComponent
                        iconName="Info"
                        iconSize={"20px"}
                        color={"#c6c6c6"}
                      />
                    </span>
                  )}
                </p>
              )}
            </li>
            <li>
              <section
                className="size-14 flex justify-center items-center rounded-full"
                style={{ backgroundColor: addAlphaToHex(color, 20) }}
              >
                <DynamicIconComponent
                  iconName={iconName}
                  iconSize={"30px"}
                  color={color}
                />
              </section>
            </li>
          </ul>
        </li>
      </ul>
    </section>
  );
};
