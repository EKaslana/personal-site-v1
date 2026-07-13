import { Suspense } from "react";

import { SiteExperience } from "@/components/site-experience";

export default function Home() {
  return (
    <Suspense fallback={null}>
      <SiteExperience />
    </Suspense>
  );
}
