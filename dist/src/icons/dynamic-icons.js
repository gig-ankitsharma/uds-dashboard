import React, { Suspense } from "react";
import * as Icons from "@mui/icons-material";
export const DynamicIconComponent = ({
  iconName,
  className,
  iconSize = "20px",
  color,
}) => {
  let IconComponent = Icons.Analytics;
  // @ts-ignore
  if (iconName && Icons[iconName]) {
    // @ts-ignore
    IconComponent = Icons[iconName];
  }
  return React.createElement(
    Suspense,
    { fallback: React.createElement("span", null, "Loading...") },
    React.createElement(IconComponent, {
      sx: { fontSize: iconSize, color },
      className: className,
    }),
  );
};
