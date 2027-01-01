import { createContext, useContext } from 'react';
import type { SiteData } from '@/data/siteData';
import siteData from '@/data/siteData';
import christmasSiteData from '@/data/christmasSiteData';

const SiteDataContext = createContext<SiteData>(siteData);

export const SiteDataProvider = SiteDataContext.Provider;

export function useSiteData(): SiteData {
  return useContext(SiteDataContext);
}

export function resolveSiteData(christmas: boolean): SiteData {
  return christmas ? christmasSiteData : siteData;
}
