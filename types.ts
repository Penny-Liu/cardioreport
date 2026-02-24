
export interface Vessel {
  id: string;
  en: string;
  reportEn: string;
  cn: string;
  abbr: string;
  territory: string;
}

export interface StenosisOption {
  value: string;
  label: string;
  weight: number;
  rank: number;
  en: string;
  cn: string;
}

export interface VesselData {
  calcification: boolean;
  softPlaque: boolean;
  stenosis: string;
  bridgeLength: string;
  bridgeDepth: string;
  stent: boolean;
  stentStenosis: string;
  spottyCalc: boolean;
  positiveRemodeling: boolean;
  lowAttenuation: boolean;
  napkinRing: boolean;
  motionArtifact: boolean;
}

export interface GeneralInfo {
  calciumScore: string;
  calciumText: string;
  scanMode: string;
  contrastType: string;
  contrastVol: string;
  contrastRate: string;
  meds_ntg: string;
  meds_esmolol: string;
  meds_inderal: string;
  dominance: string;
  morphologyEn: string;
  morphologyCn: string;
  cadRadsManual: string;
  cadRadsAuto: string;
  hasCabg: boolean;
  pGrade: string;
  cGrade: string;
}

export interface CabgData {
  lima: string;
  graft1: string;
  graft2: string;
  graft3: string;
}
