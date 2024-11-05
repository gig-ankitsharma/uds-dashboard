// @ts-ignore
import React, { CSSProperties } from "react";

import "./stat-column.css";

import { STAT_COL_MAPPING_DETAILS_TYPE, API_DATA_TYPE } from "../../types";
import { addAlphaToHex } from "../../common";
import { useInit } from "../../hooks/useInit";
import { apiHandler } from "../../data-fetch-layer";
import { icons } from "../../icons";
import { useDispatch, useSelector } from "react-redux";
import { setData } from "../../reducer/rows.slice";
import { ROOT_STORE_TYPE } from "../../reducer/store";

interface STAT_COL_API_DATA_TYPE extends API_DATA_TYPE {
  mappings: {
    [key: string]: STAT_COL_MAPPING_DETAILS_TYPE;
  };
}

export interface STAT_COL {
  api: STAT_COL_API_DATA_TYPE;
  stats: { [key: string]: STAT_CARD_DATA_TYPE };
}

export interface STAT_ROW_DATA_TYPE {
  stats: {
    [key: string]: string;
  };
}

export interface STAT_CARD_DATA_TYPE {
  text: string;
  subText: string;
  iconName: string;
  color: string;
}

export function StatCard({
  color,
  text,
  subText,
  iconName,
}: STAT_CARD_DATA_TYPE) {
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
  stats: { [key: string]: STAT_CARD_DATA_TYPE };
  api: API_DATA_TYPE;
}
export function CardColumn({ id, childId, api }: RenderStatCardType) {
  const dispatch = useDispatch();
  const style: CSSProperties = {};

  const stats = useSelector((state: ROOT_STORE_TYPE) => {
    const curRow = state.row[id];

    if (curRow) {
      const curCol = curRow.cols[childId];

      if ("stats" in curCol) {
        return curCol.stats;
      }
    }

    return null;
  });

  useInit(() => {
    apiHandler
      .GET(api)
      .then((data) => {
        dispatch(
          setData({
            data: data,
            parentId: id,
            childId: childId,
          }),
        );
      })
      .catch(console.error);
  });

  return (
    <section style={style} className="col flex-grow stat-cards">
      {stats &&
        Object.keys(stats).map((s, i) => (
          <StatCard key={i} {...stats[s]}></StatCard>
        ))}
    </section>
  );
}
