import koshiData from './koshi.json';
import madheshData from './madhesh.json';
import bagmatiData from './bagmati.json';
import gandakiData from './gandaki.json';
import lumbiniData from './lumbini.json';
import karnaliData from './karnali.json';
import sudurpaschimData from './sudurpaschim.json';

export interface TranslatedName {
  en: string;
  np: string;
}

export interface Candidate {
  name: TranslatedName;
  party?: TranslatedName;
  votes: number;
  isWinner: boolean;
}

export interface Constituency {
  name: TranslatedName;
  electorate: number;
  status: string;
  isCounting: boolean;
  isPopular?: boolean;
  popularId?: number;
  candidates: Candidate[];
}

export interface District {
  name: TranslatedName;
  constituencies: Constituency[];
}

export interface ProvinceData {
  province: TranslatedName;
  totalConstituencies: number;
  districts: District[];
}

export const provinces: ProvinceData[] = [
  koshiData as ProvinceData,
  madheshData as ProvinceData,
  bagmatiData as ProvinceData,
  gandakiData as ProvinceData,
  lumbiniData as ProvinceData,
  karnaliData as ProvinceData,
  sudurpaschimData as ProvinceData,
];
