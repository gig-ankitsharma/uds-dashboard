// @ts-ignore
import React, { CSSProperties, useEffect, useMemo, useState } from "react";

import "./stat-column.css";

import { API_DATA_TYPE, STAT_CARD_DATA_DYNAMIC_MAPPER } from "../../types";
import { addAlphaToHex } from "../../common";
import { useInit } from "../../hooks/useInit";
import { icons } from "../../icons";
import { useDispatch, useSelector } from "react-redux";
import {
  ROOT_STORE_DISPATCH_TYPE,
  ROOT_STORE_TYPE,
  TABULAR_CHART_RESPONSE_DATA_TYPE,
  fetchCol,
} from "../../reducer";
import {
  globalCommunicator,
  isNonTabMapDataType,
  MAPPING_ROW_DATA_TYPE,
} from "../../inter-module-communicator";
import { LoadingTableShimmer } from "../row";
import { defaultColor } from "../../theme";

export interface STAT_COL {
  api: API_DATA_TYPE;
  stats: null | TABULAR_CHART_RESPONSE_DATA_TYPE[];
  loading: boolean;
  error: string;
  endpoint: string;
}

export interface STAT_ROW_DATA_TYPE {
  stats: {
    [key: string]: string;
  };
}

interface STAT_CARD_DATA_TYPE {
  text: string;
  subText: string;
  iconName: string;
  color: string;
}

export interface STAT_CARD_INPUT_DATA_TYPE {
  [key: string]: STAT_CARD_DATA_TYPE;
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

function StatCard({ color, text, subText, iconName }: STAT_CARD_DATA_TYPE) {
  const style = {};

  const StatIcon = icons[iconName] ?? icons.default;

  return (
    <section style={style} className="stat-card bg-white shadow-md my-4">
      <ul className="flex items-center">
        <li>
          <section
            className="stat-color"
            style={{ background: color }}
          ></section>
        </li>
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
}

interface RenderStatCardType {
  id: number;
  childId: number;
}
export function CardColumn({ id, childId }: RenderStatCardType) {
  const dispatch = useDispatch<ROOT_STORE_DISPATCH_TYPE>();
  const style: CSSProperties = {};

  const curColData = useSelector((state: ROOT_STORE_TYPE) => {
    const curCol = state.rows[id].cols[childId];
    return curCol as STAT_COL;
  });

  const { error, loading, stats, api, endpoint } = curColData;

  useEffect(() => {
    if (loading) {
      dispatch(
        fetchCol({
          payload: api.payload,
          colIdIndexes: { parentId: id, childId },
          endpoint: endpoint,
        }),
      );
    }
  }, [loading]);

  const [normalizedStatData, setNormalizedStatData] =
    useState<STAT_CARD_INPUT_DATA_TYPE>();
  useEffect(() => {
    const effect = async () => {
      if (stats && stats.length > 0) {
        const globalMapping = globalCommunicator.mappings;

        let mappings: MAPPING_ROW_DATA_TYPE = null;
        if (globalMapping) {
          const curRowMapping = globalMapping[id];
          if (curRowMapping) {
            const curColMappings = curRowMapping[childId];
            if (isNonTabMapDataType(curColMappings)) {
              // TODO: check if the color are added here
              mappings = curColMappings;
            }
          }
        }

        if (isStatCardDataDynamicMapper(mappings)) {
          const mappedData = await mappings(stats);
          setNormalizedStatData(mappedData);
        } else {
          const normalizedStatData: STAT_CARD_INPUT_DATA_TYPE = {};
          for (let i = 0; i < stats.length; i++) {
            const { data } = stats[i];

            const key =
              data.length > 0 ? Object.keys(data[0])[0] : "<invalid attribute>";
            const value = data.reduce(
              (acc, cur) =>
                acc +
                (typeof cur.value === "number"
                  ? cur.value
                  : parseInt(cur.value)),
              0,
            );

            normalizedStatData[key] = {
              text: value.toString(),
              iconName: "",
              subText: key,
              color: "",
            };
          }

          if (typeof mappings === "object") {
            for (const key in mappings) {
              // only process the data for which mapping is specifed in the mapping details
              if (normalizedStatData[key]) {
                normalizedStatData[key].iconName =
                  mappings[key].icon ?? "default";
                normalizedStatData[key].subText =
                  mappings[key].value ?? "<empty text>";
                normalizedStatData[key].color =
                  mappings[key].color ?? defaultColor;
              }
            }
          }

          return normalizedStatData;
        }
      }
    };
    effect();
  }, [stats]);

  if (loading) {
    return (
      <section style={style} className="col flex-grow stat-cards loading">
        <LoadingTableShimmer />
      </section>
    );
  }

  if (error) {
    <section style={style} className="col flex-grow stat-cards error">
      {error}
    </section>;
  }

  return (
    <section style={style} className="col flex-grow stat-cards">
      {normalizedStatData &&
        Object.keys(normalizedStatData).map((s) => (
          <StatCard key={s} {...normalizedStatData[s]}></StatCard>
        ))}
    </section>
  );
}
