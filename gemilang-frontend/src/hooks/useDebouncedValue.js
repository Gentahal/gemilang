import { useEffect, useState } from "react";

/**
 * Menunda pembaruan nilai sampai user berhenti mengetik selama `delay` ms,
 * sehingga filter tidak diproses pada setiap ketikan.
 */
export default function useDebouncedValue(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
