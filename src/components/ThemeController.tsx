"use client";
import { useEffect } from "react";
export default function ThemeController() {
  useEffect(() => {
    const apply = () => {
      const theme = localStorage.getItem("lambrk_theme");
      if (theme === "light" || theme === "dark")
        document.documentElement.dataset.theme = theme;
      else delete document.documentElement.dataset.theme;
    };
    apply();
    window.addEventListener("storage", apply);
    window.addEventListener("lambrk:theme", apply);
    return () => {
      window.removeEventListener("storage", apply);
      window.removeEventListener("lambrk:theme", apply);
    };
  }, []);
  return null;
}
