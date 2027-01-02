import { createContext } from "react";
import type { MonitorLocalJogo } from "../../../utils/games/monitorLocalJogo";

export const ContextoMonitorLocal = createContext<MonitorLocalJogo | null>(null);
