declare module "react-simple-maps" {
  import type { ComponentType, ReactNode } from "react";

  type GeographyData = {
    rsmKey: string;
    properties: {
      name: string;
    };
  };

  export const ComposableMap: ComponentType<{
    projectionConfig?: { scale?: number };
    children?: ReactNode;
  }>;
  export const ZoomableGroup: ComponentType<{
    center?: number[];
    zoom?: number;
    minZoom?: number;
    maxZoom?: number;
    onMoveEnd?: (position: { coordinates?: number[]; zoom?: number }) => void;
    children?: ReactNode;
  }>;
  export const Geographies: ComponentType<{
    geography: string;
    children: (props: { geographies: GeographyData[] }) => ReactNode;
  }>;
  export const Geography: ComponentType<{
    geography: GeographyData;
    onClick?: () => void;
    style?: Record<string, Record<string, string>>;
  }>;
}
