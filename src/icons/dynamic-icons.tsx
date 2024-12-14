import React, { FC, Suspense } from "react";
import * as Icons from "@mui/icons-material";

interface DYNMAIC_ICON_COMPONENT_TYPE {
  iconName?: string; // Name of the MUI icon to load
  className?: string; // Optional className for styling
  iconSize?: string;
  color?: string;
}

export const DynamicIconComponent: FC<DYNMAIC_ICON_COMPONENT_TYPE> = ({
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
  return (
    <Suspense fallback={<span>Loading...</span>}>
      <IconComponent sx={{ fontSize: iconSize, color }} className={className} />
    </Suspense>
  );
};
