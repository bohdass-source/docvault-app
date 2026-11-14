"use client";

import { useEffect, useState } from "react";
import { saveThemeAction } from "@/actions/theme";
import { defaultTheme, isTheme, themeCookie, themes, type Theme } from "@/lib/themes";

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.cookie = `${themeCookie}=${theme}; path=/; max-age=31536000; samesite=lax`;
}

function currentTheme(): Theme {
  const value = document.documentElement.dataset.theme;
  return isTheme(value) ? value : defaultTheme;
}

/**
 * Six colour circles. Tapping one recolours the whole interface at once,
 * remembers the choice in this browser and saves it to the account.
 *
 * `accountTheme` is the theme stored on the signed-in user. When it
 * differs from what this browser remembers (a new device, or after
 * signing in), the account wins.
 */
export function ThemePicker({
  label,
  names,
  accountTheme,
}: {
  label: string;
  names: Record<Theme, string>;
  accountTheme?: string;
}) {
  const [active, setActive] = useState<Theme | null>(null);

  useEffect(() => {
    // The theme lives outside React (on <html>, set before first paint),
    // so it can only be read after mount.
    const fromAccount = isTheme(accountTheme) ? accountTheme : null;
    if (fromAccount && fromAccount !== currentTheme()) applyTheme(fromAccount);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing with the DOM, see above
    setActive(currentTheme());
  }, [accountTheme]);

  function choose(theme: Theme) {
    applyTheme(theme);
    setActive(theme);
    void saveThemeAction(theme);
  }

  return (
    <div role="radiogroup" aria-label={label} className="flex items-center gap-2">
      {themes.map((theme) => (
        <button
          key={theme}
          type="button"
          role="radio"
          aria-checked={active === theme}
          aria-label={names[theme]}
          title={names[theme]}
          data-swatch={theme}
          onClick={() => choose(theme)}
          className={
            "theme-swatch h-6 w-6 rounded-full border-2 bg-(--swatch) " +
            "transition-transform duration-300 ease-settle motion-safe:hover:scale-110 motion-safe:active:scale-95 " +
            (active === theme ? "border-ink" : "border-(--swatch-ring)")
          }
        />
      ))}
    </div>
  );
}
