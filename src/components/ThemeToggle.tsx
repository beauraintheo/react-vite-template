import { Monitor, Moon, Sun } from "lucide-react";
import type { ReactElement } from "react";

import { Button } from "@/components/ui/Button";
import { useTheme } from "@/hooks/useTheme";
import { nextTheme, type Theme } from "@/lib/theme";

const LABELS: Record<Theme, string> = {
  dark: "Thème sombre",
  light: "Thème clair",
  system: "Thème du système",
};

const ICONS: Record<Theme, ReactElement> = {
  dark: <Moon aria-hidden="true" />,
  light: <Sun aria-hidden="true" />,
  system: <Monitor aria-hidden="true" />,
};

export const ThemeToggle = (): ReactElement => {
  const { setTheme, theme } = useTheme();

  return (
    <Button
      aria-label={`${LABELS[theme]}, changer de thème`}
      onClick={(): void => setTheme(nextTheme(theme))}
      size="icon"
      title={LABELS[theme]}
      variant="ghost"
    >
      {ICONS[theme]}
    </Button>
  );
};
