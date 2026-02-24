import { VesselData, Vessel } from '../types';
import { STENOSIS_OPTIONS, VESSEL_LIST } from '../constants';

export interface CalculationResult {
    cGrade: string;
    pGrade: string;
    cadRadsAuto: string;
}

export const calculateCadRads = (
    vesselData: Record<string, VesselData>,
    calciumScoreStr: string,
    hasCabg: boolean
): CalculationResult => {
    if (Object.keys(vesselData).length === 0) {
        return { cGrade: '0', pGrade: 'P0', cadRadsAuto: '' };
    }

    let maxRank = 0;
    let hasNonDiagnostic = false;
    let affectedTerritories = { RCA: false, LAD: false, LCX: false, LM: false };

    Object.keys(vesselData).forEach(id => {
        const d = vesselData[id];
        const vInfo = VESSEL_LIST.find(v => v.id === id);
        
        let rank = 0;
        let isNonDiag = false;

        if (d.stent) {
             if (d.stentStenosis === 'ISR') {
                 isNonDiag = true; 
             } else {
                 const opt = STENOSIS_OPTIONS.find(o => o.value === d.stentStenosis);
                 if (opt) {
                     if (opt.value === 'non-diagnostic') isNonDiag = true;
                     else rank = opt.rank;
                 }
             }
        } else {
             const opt = STENOSIS_OPTIONS.find(o => o.value === d.stenosis);
             if (opt) {
                 if (opt.value === 'non-diagnostic') isNonDiag = true;
                 else rank = opt.rank;
             }
        }

        if (isNonDiag) {
            hasNonDiagnostic = true;
        } else {
            if (rank > maxRank) maxRank = rank;
            if (vInfo && rank >= 4 && vInfo.territory) {
                affectedTerritories[vInfo.territory as keyof typeof affectedTerritories] = true;
            }
            if (vInfo && vInfo.territory === 'LM' && rank >= 3) {
                affectedTerritories.LM = true;
            }
        }
    });

    let cGrade = maxRank.toString();
    if (maxRank === 4 || maxRank === 3) {
        if (affectedTerritories.LM) cGrade = '4B';
        else if (affectedTerritories.RCA && affectedTerritories.LAD && affectedTerritories.LCX) cGrade = '4B';
        else if (maxRank === 4) cGrade = '4A';
    }
    if (hasNonDiagnostic && maxRank < 3) cGrade = 'N';

    let pGrade = 'P0';
    const cac = parseFloat(calciumScoreStr);
    if (!isNaN(cac)) {
        if (cac === 0 && maxRank === 0) pGrade = 'P0';
        else if (cac <= 100) pGrade = 'P1';
        else if (cac <= 300) pGrade = 'P2';
        else if (cac <= 1000) pGrade = 'P3';
        else pGrade = 'P4';
    } else {
        let sis = 0;
        Object.values(vesselData).forEach(d => {
            if (d.calcification || d.softPlaque || d.stent || (d.stenosis !== '0' && d.stenosis !== 'non-diagnostic')) sis++;
        });
        if (sis === 0) pGrade = 'P0';
        else if (sis <= 2) pGrade = 'P1';
        else if (sis <= 4) pGrade = 'P2';
        else if (sis <= 7) pGrade = 'P3';
        else pGrade = 'P4';
    }
    
    // Special rule: if C=0 but P>0, C should be 1
    if (cGrade === '0' && pGrade !== 'P0') cGrade = '1';

    let modifiers: string[] = [];
    if (Object.values(vesselData).some(d => d.spottyCalc || d.positiveRemodeling || d.lowAttenuation || d.napkinRing)) modifiers.push('H');
    if (Object.values(vesselData).some(d => d.stent)) modifiers.push('S');
    if (hasCabg) modifiers.push('G');
    const modStr = modifiers.length > 0 ? '/' + modifiers.join('/') : '';
    
    return {
        cGrade,
        pGrade,
        cadRadsAuto: `CAD-RADS ${cGrade}/${pGrade}${modStr}`
    };
};