import React, { FC, Suspense } from "react";
import * as Icons from "@mui/icons-material";

interface DYNMAIC_ICON_COMPONENT_TYPE {
  iconName: string; // Name of the MUI icon to load
  className?: string; // Optional className for styling
}

export const DynamicIconComponent: FC<DYNMAIC_ICON_COMPONENT_TYPE> = ({
  iconName,
  className,
}) => {
  // @ts-ignore
  const IconComponent = Icons[iconName] ?? Icons.Analytics;
  return (
    <Suspense fallback={<span>Loading...</span>}>
      <IconComponent className={className} />
    </Suspense>
  );
};
