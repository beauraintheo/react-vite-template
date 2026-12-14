import { useSyncExternalStore } from "react";

import { getStoredTheme, storeTheme, subscribeTheme, type Theme } from "@/lib/theme";

type UseTheme = {
  setTheme: (theme: Theme) => void;
  theme: Theme;
};

export const useTheme = (): UseTheme => {
  const theme = useSyncExternalStore(subscribeTheme, getStoredTheme);

  return { setTheme: storeTheme, theme };
};
