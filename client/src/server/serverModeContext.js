import { createContext, useContext } from "react";

export const ServerModeContext = createContext({ mode: null, error: null });

export function useServerModeContext() {
  return useContext(ServerModeContext);
}
