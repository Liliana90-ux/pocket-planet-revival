import { createContext, useContext, useSyncExternalStore } from 'react';
import { game } from '../game/simulation';
import type { HabitatId, SheetName } from '../game/types';
import type { Effects } from '../art/effects';
import type { WorldRenderer } from '../art/worldRenderer';
export const useGame = () => {
  useSyncExternalStore(game.subscribe, game.snapshot);
  return game;
};
export type UIState = {
  sheet: SheetName;
  open: (s: SheetName) => void;
  close: () => void;
  toast: (s: string) => void;
  plot: number;
  stone: number;
  quick: (k: HabitatId, sticky: boolean) => void;
  decorate: (n: number) => void;
  chapter: (n: number) => void;
  finale: () => void;
  reset: () => void;
  play: () => void;
  valley: () => void;
  snapshot: () => void;
  fx: () => Effects | null;
  world: () => WorldRenderer | null;
  isTitle: boolean;
};
export const UIContext = createContext<UIState | null>(null);
export function useUI() {
  const c = useContext(UIContext);
  if (!c) throw new Error('Game interface is unavailable.');
  return c;
}
