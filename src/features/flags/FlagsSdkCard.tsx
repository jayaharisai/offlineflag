"use client";

import { useRouter } from "next/navigation";
import { SdkSetupCard } from "@/components/ui/sdk-setup-card";

/** The banner above the flags list: shows whether an app has connected, and opens the setup guide. */
export function FlagsSdkCard({ connected }: { connected: boolean }) {
  const router = useRouter();

  return connected ? (
    <SdkSetupCard
      buttonLabel="View setup"
      description="Your app is reading flags from Offlineflag."
      onSetup={() => router.push("/dashboard/sdk-integration")}
      title="SDK connected"
    />
  ) : (
    <SdkSetupCard onSetup={() => router.push("/dashboard/sdk-integration")} />
  );
}
