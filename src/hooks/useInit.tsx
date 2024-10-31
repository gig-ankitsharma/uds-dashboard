import { useEffect, useState } from "react";

export const useInit = (cb: Function, ...args: any) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (!mounted) {
      setMounted(true);
      cb(...args);
    }
  }, [mounted, cb, args]);
};
