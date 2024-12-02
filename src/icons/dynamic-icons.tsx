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
  // @ts-ignore
  const IconComponent = (iconName && Icons[iconName]) ?? Icons.Analytics;
  return (
    <Suspense fallback={<span>Loading...</span>}>
      <IconComponent sx={{ fontSize: iconSize, color }} className={className} />
    </Suspense>
  );
};
