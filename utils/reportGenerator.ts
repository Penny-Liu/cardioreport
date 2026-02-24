
import { GeneralInfo, VesselData, CabgData } from '../types';
import { VESSEL_LIST, STENOSIS_OPTIONS, RISK_FEATURE_LABELS, GRAFT_OPTIONS, STENT_STENOSIS_OPTIONS } from '../constants';

export const generateReport = (
    generalInfo: GeneralInfo,
    vesselData: Record<string, VesselData>,
    cabgData: CabgData
): string => {
    if (Object.keys(vesselData).length === 0) return '';
    
    const reportStructure: any = { 
        procedure: '', 
        header: '', 
        cabg: [], 
        findings: [], 
        highRiskNotes: [], 
        bridges: [], 
        stents: [], 
        artifacts: [], 
        conclusion: '' 
    };
    
    // Procedure
    const medList = [];
    if (generalInfo.meds_ntg) medList.push(`NTG ${generalInfo.meds_ntg} dose`);
    if (generalInfo.meds_esmolol) medList.push(`Esmolol ${generalInfo.meds_esmolol} ml`);
    if (generalInfo.meds_inderal) medList.push(`Inderal ${generalInfo.meds_inderal} dose`);
    const medsStr = medList.length > 0 ? `Medication(s) administered: ${medList.join(', ')}` : '';
    const contrastStr = `IV contrast: ${generalInfo.contrastType}, ${generalInfo.contrastVol || '--'} ml, ${generalInfo.contrastRate || '--'} ml/s`;
    reportStructure.procedure = [`Scan Mode: ${generalInfo.scanMode}`, contrastStr, medsStr].filter(s => s).join('\n');

    // Header
    reportStructure.header = `The total calcium score of coronary arteries 冠狀動脈指數 : ${generalInfo.calciumScore || '--'} ${generalInfo.calciumText ? `( ${generalInfo.calciumText} )` : ''}\nDominance of coronary artery system 主要血流供應 : ${generalInfo.dominance}\nCardiac morphology : ${generalInfo.morphologyEn}\n心臟外觀結構 : ${generalInfo.morphologyCn}`;

    // CABG
    if (generalInfo.hasCabg) {
        GRAFT_OPTIONS.forEach(g => { 
            if (cabgData[g.id as keyof CabgData]) {
                reportStructure.cabg.push(`${g.label}: ${cabgData[g.id as keyof CabgData]}`); 
            }
        });
    }

    // Findings
    const activeFindings: any[] = [];
    const artifactVessels: any[] = [];

    VESSEL_LIST.forEach(v => {
      const data = vesselData[v.id];
      const stenosisObj = STENOSIS_OPTIONS.find(opt => opt.value === data.stenosis);
      
      // Artifact collection
      if (data.motionArtifact) {
          artifactVessels.push(v);
      }
      
      const risksEn: string[] = [];
      const risksCn: string[] = [];
      
      if (data.spottyCalc) { risksEn.push(RISK_FEATURE_LABELS.spottyCalc.en); risksCn.push(RISK_FEATURE_LABELS.spottyCalc.cn); }
      if (data.positiveRemodeling) { risksEn.push(RISK_FEATURE_LABELS.positiveRemodeling.en); risksCn.push(RISK_FEATURE_LABELS.positiveRemodeling.cn); }
      if (data.lowAttenuation) { risksEn.push(RISK_FEATURE_LABELS.lowAttenuation.en); risksCn.push(RISK_FEATURE_LABELS.lowAttenuation.cn); }
      if (data.napkinRing) { risksEn.push(RISK_FEATURE_LABELS.napkinRing.en); risksCn.push(RISK_FEATURE_LABELS.napkinRing.cn); }
      
      if (risksEn.length > 0) {
          const featureNoun = risksEn.length === 1 ? 'feature' : 'features';
          const verb = risksEn.length === 1 ? 'is' : 'are';
          reportStructure.highRiskNotes.push(`High-risk plaque ${featureNoun} (${risksEn.join(', ')}) ${verb} noted in ${v.reportEn}.\n${v.cn}發現高風險斑塊特徵 (${risksCn.join('、')})。`);
      }
      
      if (!data.stent && data.stenosis !== '0' && data.stenosis !== 'non-diagnostic') {
          activeFindings.push({ vessel: v, data: data, stenosisObj: stenosisObj });
      }
    });

    if (artifactVessels.length > 0) {
        const artifactEn = `Image quality of ${artifactVessels.map(v => v.reportEn).join(', ')} is limited by motion artifact.`;
        const artifactCn = `${artifactVessels.map(v => v.cn).join('、')}之影像品質因運動假影干擾而受限。`;
        reportStructure.artifacts.push(`${artifactEn}\n${artifactCn}`);
    }

    const groupedFindings: Record<string, any> = {};
    activeFindings.forEach(item => {
        const key = item.data.stenosis;
        if (!groupedFindings[key]) groupedFindings[key] = { stenosisObj: item.stenosisObj, vessels: [] };
        groupedFindings[key].vessels.push(item);
    });

    [...STENOSIS_OPTIONS].sort((a, b) => b.weight - a.weight).forEach(opt => {
        const group = groupedFindings[opt.value];
        if (!group) return;
        
        const vesselsEn = group.vessels.length > 1 ? group.vessels.map((v:any) => v.vessel.reportEn).slice(0, -1).join(', ') + ' and ' + group.vessels.map((v:any) => v.vessel.reportEn).slice(-1) : group.vessels[0].vessel.reportEn;
        const vesselsCn = group.vessels.map((v:any) => v.vessel.cn).join('、');
        let hasCalc = group.vessels.some((v:any) => v.data.calcification);
        let hasSoft = group.vessels.some((v:any) => v.data.softPlaque);
        let plaqueEn = (hasCalc && hasSoft) ? 'mixed plaques' : hasCalc ? 'calcified plaques' : hasSoft ? 'non-calcified plaques' : 'plaques';
        let plaqueCn = (hasCalc && hasSoft) ? '混合型斑塊' : hasCalc ? '鈣化斑塊' : hasSoft ? '非鈣化(軟)斑塊' : '斑塊';
        reportStructure.findings.push(`There are ${plaqueEn} in ${vesselsEn} with ${group.stenosisObj.en}.\n${vesselsCn}有${plaqueCn}特性，造成${group.stenosisObj.cn}。`);
    });

    // Bridge Logic
    VESSEL_LIST.forEach(v => {
      const data = vesselData[v.id];
      const len = parseFloat(data.bridgeLength);
      const dep = parseFloat(data.bridgeDepth); 
      
      if (!isNaN(len) && len > 0 && !isNaN(dep) && dep > 0) {
          reportStructure.bridges.push(`Myocardial bridging in ${v.reportEn} is depicted (L:${data.bridgeLength}cm, D:${data.bridgeDepth}cm).\n${v.cn}有先天性心肌橋(長:${data.bridgeLength}cm, 深:${data.bridgeDepth}cm)。`);
      } else if (!isNaN(len) && len > 0) {
           reportStructure.bridges.push(`Myocardial bridging in ${v.reportEn} is depicted.\n${v.cn}有先天性心肌橋。`);
      }
    });

    const groupedStents: Record<string, any[]> = {};
    VESSEL_LIST.forEach(v => {
      const data = vesselData[v.id];
      if (data.stent) {
          const stentVal = data.stentStenosis || 'none';
          if (!groupedStents[stentVal]) groupedStents[stentVal] = [];
          groupedStents[stentVal].push(v);
      }
    });

    Object.keys(groupedStents).forEach(stentVal => {
        const vessels = groupedStents[stentVal];
        const vesselsEn = vessels.map(v => v.reportEn).join(' and ');
        const vesselsCn = vessels.map(v => v.cn).join('及');

        if (stentVal === '0') {
            reportStructure.stents.push(`Status post stent placement in ${vesselsEn}. The stent lumen is patent. No restenosis is detected.\n${vesselsCn}置入血管支架。目前支架暢通，無明顯再狹窄。`);
        } else if (stentVal === 'ISR') {
            reportStructure.stents.push(`Status post stent placement in ${vesselsEn}. Neointimal hyperplasia with restenosis is detected.\n${vesselsCn}置入血管支架。發現新生內膜增生造成再狹窄。`);
        } else if (stentVal && stentVal !== 'none') {
            const stenObj = STENOSIS_OPTIONS.find(o => o.value === stentVal) || STENT_STENOSIS_OPTIONS.find(o => o.value === stentVal);
            if (stenObj && (stenObj as any).en) {
                const enText = (stenObj as any).en.replace('stenosis', 'restenosis');
                const cnText = (stenObj as any).cn.replace('狹窄', '再狹窄');
                reportStructure.stents.push(`Status post stent placement in ${vesselsEn}. Neointimal hyperplasia with ${enText} is noted.\n${vesselsCn}置入血管支架。有新生內膜增生並造成${cnText}。`);
            } else {
                 reportStructure.stents.push(`Status post stent placement in ${vesselsEn}.\n${vesselsCn}置入血管支架。`);
            }
        } else {
            reportStructure.stents.push(`Status post stent placement in ${vesselsEn}.\n${vesselsCn}置入血管支架。`);
        }
    });

    let recommendations = [];
    const cGrade = generalInfo.cGrade;
    const pGrade = generalInfo.pGrade;

    if (['4A', '4B', '5', '4'].includes(cGrade)) {
        recommendations.push("Suggest invasive coronary angiography (ICA) or further interventional assessment.\n建議進行心導管檢查(評估是否需要通血管)。");
    } else if (cGrade === '3') {
        recommendations.push("Consider functional testing to evaluate for ischemia.\n建議考慮進一步檢查心臟是否缺氧(功能性測試)。");
    } else {
        recommendations.push("No significant stenosis. Focus on preventive medical therapy and risk factor control.\n無顯著狹窄。請持續控制三高(血壓、血糖、血脂)，並維持良好生活型態。");
    }

    if (pGrade === 'P3' || pGrade === 'P4') {
        recommendations.push("High plaque burden detected. Aggressive preventive therapy (e.g., statin) is recommended regardless of stenosis severity.\n偵測到較多血管斑塊。即使狹窄程度不高，也建議更積極服用降膽固醇藥物(如 Statin)來預防惡化。");
    }

    let conclusion = recommendations.join('\n');
    const cadRads = generalInfo.cadRadsManual || generalInfo.cadRadsAuto;
    if (cadRads) conclusion = `${cadRads}\n` + conclusion;

    // Consolidate findings block with single newlines
    const findingsBlock = [
        ...reportStructure.artifacts,
        ...reportStructure.findings,
        ...reportStructure.highRiskNotes,
        ...reportStructure.bridges,
        ...reportStructure.stents
    ].join('\n');

    const cabgBlock = reportStructure.cabg.join('\n');

    // Build the final array, sections separated by double newlines
    return [
      '--- Procedure Details ---', reportStructure.procedure, '-------------------------', 
      reportStructure.header,
      generalInfo.hasCabg ? '--- CABG History ---' : null, 
      generalInfo.hasCabg ? cabgBlock : null,
      '--- Findings ---', 
      findingsBlock || 'No significant findings.',
      '-------------------------', 
      'Conclusion 總結:', 
      conclusion
    ].filter(item => item !== null && item !== undefined && item !== '').join('\n\n');
};
