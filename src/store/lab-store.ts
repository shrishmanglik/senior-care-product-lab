import { create } from "zustand";
import type { SurfaceState } from "@/domain/types";

export type SurfaceId = "brief" | "discovery" | "current-state" | "roadmap" | "modernization" | "review" | "outcomes" | "release";

interface LabState {
  activeSurface: SurfaceId;
  surfaceState: SurfaceState;
  setActiveSurface: (surface: SurfaceId) => void;
  setSurfaceState: (state: SurfaceState) => void;
}

export const useLabStore = create<LabState>((set) => ({
  activeSurface: "brief",
  surfaceState: "ready",
  setActiveSurface: (activeSurface) => set({ activeSurface }),
  setSurfaceState: (surfaceState) => set({ surfaceState }),
}));
