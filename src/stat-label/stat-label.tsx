import "./stat-label.css";

import { icons } from "../icons";

export interface STAT_ROW_DATA_TYPE {
  stats: {
    [key: string]: string;
  };
}

export interface StatCardDataType {
  text: string;
  subText: string;
  iconName: string;
  color: string;
}

export function StatCard({ color, text, subText, iconName }: StatCardDataType) {
  const style = {};

  const StatIcon = icons[iconName] ?? icons.default;

  return (
    <section style={style} className="stat-label">
      <ul className="flex items-center">
        <li>
          <section
            className="stat-color"
            style={{ background: color }}
          ></section>
        </li>
        <li className="w-full p-4">
          <ul className="flex justify-between">
            <li>
              <p className="text-3xl font-bold">{text}</p>
              {subText && <p className="text-gray-400">{subText}</p>}
            </li>
            <li>
              <section
                className="size-14 grid place-content-center rounded-full"
                style={{ backgroundColor: color + "33" }}
              >
                <StatIcon />
              </section>
            </li>
          </ul>
        </li>
      </ul>
    </section>
  );
}
