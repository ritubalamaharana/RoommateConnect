import { useCallback, useEffect, useState } from "react";
import { api } from "./client";

export const nice = (v) => (v ? v.replaceAll("_", " ").toLowerCase() : "-");
export const money = (v) => (v == null ? "-" : `₹${Number(v).toLocaleString("en-IN")}`);

export function useLoad(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const reload = useCallback(
    () =>
      api(path)
        .then((d) => { setData(d); setError(""); })
        .catch((e) => setError(e.message)),
    [path]
  );

  useEffect(() => { reload(); }, [reload]);

  // Runs a change, then reloads the list
  const act = async (url, method, body) => {
    try {
      await api(url, { method, body });
      await reload();
    } catch (e) {
      setError(e.message);
    }
  };

  return { data, error, setError, reload, act };
}