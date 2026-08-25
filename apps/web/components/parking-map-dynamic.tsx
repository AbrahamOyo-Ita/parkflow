"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "./ui";

export const ParkingMapDynamic = dynamic(() => import("./parking-map"), {
  ssr: false,
  loading: () => <Skeleton className="h-[360px] w-full" />,
});
