import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { categories, type Category } from "./data/menu";

const LiveMenuContext = createContext<Category[]>(categories);

export function LiveMenuProvider({ children }: { children: ReactNode }) {
  const [list, setList] = useState<Category[]>(categories);

  useEffect(() => {
    let stop = false;
    fetch("/api/menu", { headers: { accept: "application/json" } })
      .then(async (res) => {
        const type = res.headers.get("content-type") || "";
        if (!res.ok || !type.includes("json")) return null;
        return res.json();
      })
      .then((data) => {
        if (!stop && Array.isArray(data?.categories) && data.categories.length > 0) setList(data.categories);
      })
      .catch(() => {});
    return () => {
      stop = true;
    };
  }, []);

  return <LiveMenuContext.Provider value={list}>{children}</LiveMenuContext.Provider>;
}

export function useLiveMenu() {
  return useContext(LiveMenuContext);
}
