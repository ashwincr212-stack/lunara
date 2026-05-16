// src/utils/useFetchData.js
// Fetch when deps change. Loading is derived from a "key" comparison so we
// don't have to call setState synchronously inside the effect body.

import { useEffect, useState } from "react";

function depsKey(deps) {
  // Stable string key from deps. All values used here are primitives
  // (strings/null) so JSON serialization is safe and cheap.
  try {
    return JSON.stringify(deps);
  } catch {
    return String(deps);
  }
}

/**
 * @param {() => Promise<any>} fetcher  - async function to run
 * @param {Array<any>}        deps      - dependency array; fetch re-runs when any changes
 * @returns {{ loading: boolean, data: any, error: any }}
 */
export default function useFetchData(fetcher, deps) {
  const currentKey = depsKey(deps);
  const [state, setState] = useState({ data: null, error: null, key: null });

  useEffect(() => {
    let active = true;
    Promise.resolve()
      .then(() => fetcher())
      .then((res) => {
        if (!active) return;
        setState({ data: res, error: null, key: currentKey });
      })
      .catch((err) => {
        if (!active) return;
        setState({ data: null, error: err, key: currentKey });
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentKey]);

  // Loading is true until the resolved key matches the current key.
  const loading = state.key !== currentKey;

  return { loading, data: state.data, error: state.error };
}
