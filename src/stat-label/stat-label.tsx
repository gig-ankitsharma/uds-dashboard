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
      <ul>
        <li>
          <section
            className="stat-color"
            style={{ background: color }}
          ></section>
        </li>
        <li>
          <ul className="stat-label-details">
            <li>
              <p className="text-3xl font-bold">{text}</p>
              {subText && <p className="text">{subText}</p>}
            </li>
            <li>
              <section className="stat-icon-wrapper">
                <StatIcon />
              </section>
            </li>
          </ul>
        </li>
      </ul>
    </section>
  );
}
