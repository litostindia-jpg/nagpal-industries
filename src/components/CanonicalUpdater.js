"use client";

import { useEffect, Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { syncBrowserCanonical } from "../lib/categorySeo";

function CanonicalWatcher() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams?.toString() || "";

  useEffect(() => {
    syncBrowserCanonical();
  }, [pathname, search]);

  return null;
}

export default function CanonicalUpdater() {
  return (
    <Suspense fallback={null}>
      <CanonicalWatcher />
    </Suspense>
  );
}
