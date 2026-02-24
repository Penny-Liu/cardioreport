import { Vessel, StenosisOption } from './types';

export const VESSEL_LIST: Vessel[] = [
  { id: '1', en: 'Proximal RCA', reportEn: 'proximal RCA', cn: '右冠狀動脈近段', abbr: 'Prox RCA', territory: 'RCA' },
  { id: '2', en: 'Mid RCA', reportEn: 'mid RCA', cn: '右冠狀動脈中段', abbr: 'Mid RCA', territory: 'RCA' },
  { id: '3', en: 'Dist. RCA', reportEn: 'distal RCA', cn: '右冠狀動脈遠段', abbr: 'Dist RCA', territory: 'RCA' },
  { id: '4', en: 'R-PDA', reportEn: 'R-PDA', cn: '右冠狀動脈後降枝', abbr: 'R-PDA', territory: 'RCA' },
  { id: '5', en: 'LM', reportEn: 'LM', cn: '左冠狀動脈主幹', abbr: 'LM', territory: 'LM' },
  { id: '6', en: 'Proximal LAD', reportEn: 'proximal LAD', cn: '左冠狀動脈前降枝近段', abbr: 'Prox LAD', territory: 'LAD' },
  { id: '7', en: 'Mid LAD', reportEn: 'mid LAD', cn: '左冠狀動脈前降枝中段', abbr: 'Mid LAD', territory: 'LAD' },
  { id: '8', en: 'Dist. LAD', reportEn: 'distal LAD', cn: '左冠狀動脈前降枝遠段', abbr: 'Dist LAD', territory: 'LAD' },
  { id: '9', en: 'D1', reportEn: 'D1', cn: '左冠狀動脈前降枝對角分枝1', abbr: 'D1', territory: 'LAD' },
  { id: '10', en: 'D2', reportEn: 'D2', cn: '左冠狀動脈前降枝對角分枝2', abbr: 'D2', territory: 'LAD' },
  { id: '11', en: 'Proximal LCX', reportEn: 'proximal LCX', cn: '左冠狀動脈迴旋枝近段', abbr: 'Prox LCX', territory: 'LCX' },
  { id: '12', en: 'OM1', reportEn: 'OM1', cn: '左冠狀動脈迴旋枝鈍緣分枝1', abbr: 'OM1', territory: 'LCX' },
  { id: '13', en: 'Mid & Dist. LCX', reportEn: 'mid and distal LCX', cn: '左冠狀動脈迴旋枝中段及遠段', abbr: 'Mid/Dist LCX', territory: 'LCX' },
  { id: '14', en: 'OM2', reportEn: 'OM2', cn: '左冠狀動脈迴旋枝鈍緣分枝2', abbr: 'OM2', territory: 'LCX' },
  { id: '15', en: 'L-PDA', reportEn: 'L-PDA', cn: '左冠狀動脈後降枝', abbr: 'L-PDA', territory: 'LCX' },
  { id: '16', en: 'R-PLB', reportEn: 'R-PLB', cn: '右冠狀動脈後側枝', abbr: 'R-PLB', territory: 'RCA' },
  { id: '17', en: 'RIM', reportEn: 'RIM', cn: '左冠狀動脈中間枝', abbr: 'RIM', territory: 'LCX' },
  { id: '18', en: 'L-PLB', reportEn: 'L-PLB', cn: '左冠狀動脈後側枝', abbr: 'L-PLB', territory: 'LCX' },
];

export const STENOSIS_OPTIONS: StenosisOption[] = [
  { value: '0', label: '0', weight: 0, rank: 0, en: '', cn: '' },
  { value: '<25', label: '< 25', weight: 1, rank: 1, en: 'minimal (<25%) stenosis', cn: '極輕度 (<25%) 狹窄' },
  { value: 'about 25', label: 'about 25', weight: 2, rank: 1, en: 'minimal to mild (about 25%) stenosis', cn: '極輕度至輕度 (約 25%) 狹窄' },
  { value: '25-49', label: '25-49', weight: 3, rank: 2, en: 'mild (25-50%) stenosis', cn: '輕度 (25-50%) 狹窄' },
  { value: 'about 50', label: 'about 50', weight: 4, rank: 3, en: 'mild to moderate (about 50%) stenosis', cn: '輕度至中度 (約 50%) 狹窄' },
  { value: '50-69', label: '50-69', weight: 5, rank: 3, en: 'moderate (50-70%) stenosis', cn: '中度 (50-70%) 狹窄' },
  { value: 'about 70', label: 'about 70', weight: 6, rank: 4, en: 'moderate to severe (about 70%) stenosis', cn: '中度至重度 (約 70%) 狹窄' },
  { value: '70-99', label: '70-99', weight: 7, rank: 4, en: 'severe (>70%) stenosis', cn: '重度 (>70%) 狹窄' },
  { value: '100', label: '100', weight: 8, rank: 5, en: 'total occlusion (100%)', cn: '完全阻塞 (100%)' },
  { value: 'non-diagnostic', label: 'non-diagnostic', weight: -1, rank: -1, en: 'non-diagnostic', cn: '無法判讀' },
];

export const STENT_STENOSIS_OPTIONS = [
    { value: '', label: '--None--' },
    { value: '0', label: 'patent' }, 
    { value: 'ISR', label: 'restenosis' }, 
    { value: '<25', label: '< 25' },
    { value: '25-49', label: '25-49' },
    { value: '50-69', label: '50-69' },
    { value: '70-99', label: '70-99' },
    { value: '100', label: '100' },
    { value: 'non-diagnostic', label: 'non-diagnostic' },
    { value: 'about 50', label: 'about 50' },
    { value: 'about 70', label: 'about 70' },
];

export const CALCIUM_SCORE_RANGES = [
  { max: 0, label: 'No calcification', cn: '無鈣化' },
  { max: 100, label: 'Mild calcification', cn: '輕度冠狀動脈鈣化' },
  { max: 300, label: 'Moderate calcification', cn: '中度冠狀動脈鈣化' },
  { max: 99999, label: 'Severe calcification', cn: '重度冠狀動脈鈣化' },
];

export const GRAFT_OPTIONS = [
    { id: 'lima', label: 'LIMA' },
    { id: 'graft1', label: 'Rt Graft 1' },
    { id: 'graft2', label: 'Lt Graft 2' },
    { id: 'graft3', label: 'Lt Graft 3' },
];

export const RISK_FEATURE_LABELS = {
    spottyCalc: { en: 'Spotty calcification', cn: '點狀鈣化', label: 'Spotty calcification' },
    positiveRemodeling: { en: 'Positive remodeling', cn: '血管壁向外膨出', label: 'Positive remodeling' },
    lowAttenuation: { en: 'Low attenuation', cn: '低密度斑塊', label: 'Low attenuation' },
    napkinRing: { en: 'Napkin-ring sign', cn: '環狀亮緣斑塊', label: 'Napkin-ring sign' }
};