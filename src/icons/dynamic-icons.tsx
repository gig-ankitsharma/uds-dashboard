import React, { FC, Suspense, lazy } from "react";

interface DYNMAIC_ICON_COMPONENT_TYPE {
  iconName: string; // Name of the MUI icon to load
  className?: string; // Optional className for styling
}

export const DynamicIconComponent: FC<DYNMAIC_ICON_COMPONENT_TYPE> = ({
  iconName,
  className,
}) => {
  const IconComponent = lazy(() =>
    import(`@mui/icons-material/${iconName}`).catch(() => ({
      default: () => <span>Icon not found</span>, // Fallback for invalid icon names
    })),
  );
  return (
    <Suspense fallback={<span>Loading...</span>}>
      <IconComponent className={className} />
    </Suspense>
  );
};
