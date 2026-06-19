import { create } from 'zustand';
import type { CampaignConfig } from '../types/schema';

import backToSchool from '../data/campaigns/back-to-school.json';
import summerPlayhouse from '../data/campaigns/summer-playhouse.json';
import mysteryGiftCarnival from '../data/campaigns/mystery-gift-carnival.json';

const CAMPAIGNS: Record<string, CampaignConfig> = {
  'back-to-school': backToSchool as unknown as CampaignConfig,
  'summer-playhouse': summerPlayhouse as unknown as CampaignConfig,
  'mystery-gift-carnival': mysteryGiftCarnival as unknown as CampaignConfig,
};

export type CampaignKey =
  | 'none'
  | 'back-to-school'
  | 'summer-playhouse'
  | 'mystery-gift-carnival';

interface CampaignState {
  activeKey: CampaignKey;
  config: CampaignConfig | null;
  showOverlay: boolean;
  setActiveCampaign: (key: CampaignKey) => void;
  dismissOverlay: () => void;
}

export const useCampaignStore = create<CampaignState>((set) => ({
  activeKey: 'none',
  config: null,
  showOverlay: false,

  setActiveCampaign: (key: CampaignKey) => {
    if (key === 'none') {
      set({ activeKey: 'none', config: null, showOverlay: false });
      return;
    }
    const config = CAMPAIGNS[key] ?? null;
    set({ activeKey: key, config, showOverlay: !!config });
  },

  dismissOverlay: () => set({ showOverlay: false }),
}));

export function useActiveCampaign() {
  return useCampaignStore((state) => state.config);
}

export function useShowOverlay() {
  return useCampaignStore((state) => state.showOverlay);
}

export function useCampaignOverlayConfig() {
  return useCampaignStore((state) => state.config?.overlay ?? null);
}

export function useDismissOverlay() {
  return useCampaignStore((state) => state.dismissOverlay);
}
