"use client";

import { useSyncExternalStore } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { sounds } from "@/lib/sounds";

function subscribeEnabled(onStoreChange: () => void) {
  if (!sounds) return () => {};
  return sounds.subscribe(onStoreChange);
}

export function SoundToggle() {
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const enabled = useSyncExternalStore(
    subscribeEnabled,
    () => sounds?.isEnabled ?? false,
    () => false,
  );

  if (!mounted) {
    return (
      <Button variant="ghost" size="icon" className="w-9 h-9 opacity-50">
        <VolumeX className="h-[1.2rem] w-[1.2rem]" />
        <span className="sr-only">Toggle sound</span>
      </Button>
    );
  }

  const toggleSound = () => {
    sounds?.toggle();
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      className="w-9 h-9"
      onClick={toggleSound}
      title={enabled ? "Mute sounds" : "Enable sounds"}
    >
      {enabled ? (
        <Volume2 className="h-[1.2rem] w-[1.2rem] text-primary" />
      ) : (
        <VolumeX className="h-[1.2rem] w-[1.2rem]" />
      )}
      <span className="sr-only">Toggle sound</span>
    </Button>
  );
}
