import { useState, useEffect, useCallback } from 'react';
import type { ProvinceData } from '@/data/election/2082';

const API_BASE = 'https://api.hemantaphuyal.com/data/election/2082';

const PROVINCE_FILES = [
  'koshi', 'madhesh', 'bagmati', 'gandaki', 'lumbini', 'karnali', 'sudurpaschim'
];

interface ElectionMeta {
  lastUpdated: string;
  countingStatus: string;
  topPopularConstituencies: any[];
  topHotCompetitions: any[];
}

export interface PRParty {
  name: { en: string; np: string };
  votes: number;
  logo?: string;
}

export interface PRData {
  title: { en: string; np: string };
  totalVotes: number;
  parties: PRParty[];
}

interface ElectionData {
  provinces: ProvinceData[];
  meta: ElectionMeta;
  prData: PRData | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

// Fallback imports for offline/error scenarios
import { provinces as localProvinces } from '@/data/election/2082';
import localMeta from '@/data/election/2082/election-2082.json';
import localPR from '@/data/election/2082/pr.json';

export function useElectionData(): ElectionData {
  const [provinces, setProvinces] = useState<ProvinceData[]>(localProvinces);
  const [meta, setMeta] = useState<ElectionMeta>(localMeta as ElectionMeta);
  const [prData, setPrData] = useState<PRData | null>(localPR as PRData);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [metaRes, prRes, ...provinceResponses] = await Promise.all([
        fetch(`${API_BASE}/election-2082.json`, { cache: 'no-store' }),
        fetch(`${API_BASE}/pr.json`, { cache: 'no-store' }),
        ...PROVINCE_FILES.map(f => fetch(`${API_BASE}/${f}.json`, { cache: 'no-store' })),
      ]);

      if (!metaRes.ok) throw new Error('Failed to fetch election meta');

      const metaData = await metaRes.json();
      const prResult = prRes.ok ? await prRes.json() : localPR;
      const provincesData: ProvinceData[] = await Promise.all(
        provinceResponses.map(async (res, i) => {
          if (!res.ok) throw new Error(`Failed to fetch ${PROVINCE_FILES[i]}`);
          return res.json();
        })
      );

      setMeta(metaData);
      setPrData(prResult);
      setProvinces(provincesData);
    } catch (e: any) {
      console.warn('Using local election data:', e.message);
      setError(e.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 4 * 1000);
    return () => clearInterval(interval);
  }, [fetchData]);

  return { provinces, meta, prData, isLoading, error, refetch: fetchData };
}
