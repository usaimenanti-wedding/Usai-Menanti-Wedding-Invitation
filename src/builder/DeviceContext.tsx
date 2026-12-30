import { createContext, useContext } from "react";
import type { DeviceMode } from "./types";

export const DeviceContext = createContext<DeviceMode>("desktop");
export const useDeviceMode = () => useContext(DeviceContext);
