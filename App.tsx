
import React, { useState, useEffect, useRef } from 'react';
import { Clipboard, Calculator, Activity, Heart, Stethoscope, FileText, ChevronRight, Pill, PencilRuler } from 'lucide-react';
import { VESSEL_LIST, STENOSIS_OPTIONS, CALCIUM_SCORE_RANGES, GRAFT_OPTIONS, STENT_STENOSIS_OPTIONS, RISK_FEATURE_LABELS } from './constants';
import { VesselData, GeneralInfo, CabgData } from './types';
import CoronaryMap from './components/CoronaryMap';
import { calculateCadRads } from './utils/calculations';
import { generateReport } from './utils/reportGenerator';

// Initial state helpers
const getInitialVesselData = (): Record<string, VesselData> => {
    const initialData: Record<string, VesselData> = {};
    VESSEL_LIST.forEach(v => {
      initialData[v.id] = {
        calcification: false, 
        softPlaque: false, 
        stenosis: '0', 
        bridgeLength: '', 
        bridgeDepth: '', 
        stent: false,
        stentStenosis: '', 
        spottyCalc: false, 
        positiveRemodeling: false, 
        lowAttenuation: false, 
        napkinRing: false, 
        motionArtifact: false,
      };
    });
    return initialData;
};

// Helper to determine hidden vessels based on dominance
const getHiddenVesselIds = (dominance: string): string[] => {
    if (dominance.includes('Right-dominant')) {
        return ['15', '18']; // Hide L-PDA, L-PLB
    } else if (dominance.includes('Left-dominant')) {
        return ['4', '16']; // Hide R-PDA, R-PLB
    } else if (dominance.includes('Co-dominant')) {
        return ['16', '15']; // Hide R-PLB (#16) and L-PDA (#15)
    }
    return [];
};

// Standardized "Scan Mode" Style Class
const standardInputClass = "w-full rounded-lg border-slate-300 shadow-sm focus:border-blue-600 focus:ring-blue-600 text-base py-3 px-4 font-medium text-slate-900 bg-white placeholder-slate-400 transition-all";

export default function App() {
  const [generalInfo, setGeneralInfo] = useState<GeneralInfo>({
    calciumScore: '',
    calciumText: '',
    scanMode: 'Prospect',
    contrastType: 'Ultravist370',
    contrastVol: '',
    contrastRate: '',
    meds_ntg: '',
    meds_esmolol: '',
    meds_inderal: '',
    dominance: 'Right-dominant右側',
    morphologyEn: 'No significant abnormality.',
    morphologyCn: '無明顯異常。',
    cadRadsManual: '',
    cadRadsAuto: '',
    hasCabg: false,
    pGrade: 'P0', 
    cGrade: '0' 
  });

  const [cabgData, setCabgData] = useState<CabgData>({ lima: '', graft1: '', graft2: '', graft3: '' });
  const [vesselData, setVesselData] = useState<Record<string, VesselData>>(getInitialVesselData()); 
  const [generatedReport, setGeneratedReport] = useState('');
  
  // Ref for auto-resizing textarea
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleGeneralChange = (field: keyof GeneralInfo, value: any) => {
    let updates: Partial<GeneralInfo> = { [field]: value };
    if (field === 'calciumScore') {
      const score = parseFloat(value);
      if (!isNaN(score)) {
        const match = CALCIUM_SCORE_RANGES.find(r => score <= r.max);
        if (match) updates.calciumText = `${match.cn} (${match.label})`;
      } else {
        updates.calciumText = '';
      }
    }
    setGeneralInfo(prev => ({ ...prev, ...updates }));
  };

  const handleVesselChange = (id: string, field: keyof VesselData, value: any) => {
    setVesselData(prev => ({ ...prev, [id]: { ...prev[id], [field]: value } }));
  };

  // Auto CAD-RADS Calculation
  useEffect(() => {
    const result = calculateCadRads(vesselData, generalInfo.calciumScore, generalInfo.hasCabg);
    setGeneralInfo(prev => ({ 
        ...prev, 
        cadRadsAuto: result.cadRadsAuto,
        cGrade: result.cGrade,
        pGrade: result.pGrade
    }));
  }, [vesselData, generalInfo.calciumScore, generalInfo.hasCabg]);

  // Report Generation
  useEffect(() => {
    const report = generateReport(generalInfo, vesselData, cabgData);
    setGeneratedReport(report);
  }, [generalInfo, vesselData, cabgData]);

  // Auto-resize textarea effect
  useEffect(() => {
    if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
        textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [generatedReport]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedReport).then(() => {
        alert("Report copied to clipboard!");
    }).catch(err => {
        console.error('Failed to copy', err);
        alert("Failed to copy. Please select and copy manually.");
    });
  };

  const hiddenIds = getHiddenVesselIds(generalInfo.dominance);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      
      {/* --- Main Interactive UI (Hidden on Print) --- */}
      <div className="no-print flex flex-col min-h-screen">
        {/* Header - White Theme */}
        <header className="bg-white text-slate-900 shadow-md border-b-4 border-blue-600 sticky top-0 z-30">
            <div className="max-w-[1600px] mx-auto px-6 py-5 flex justify-between items-center">
            <div className="flex items-center space-x-4">
                <div className="p-2 bg-blue-50 rounded-xl border border-blue-100">
                    <Heart className="w-8 h-8 text-red-500 fill-current" />
                </div>
                <div>
                <h1 className="text-3xl font-black tracking-tight text-slate-900 leading-none">
                    <span className="text-slate-700 font-medium mr-2">行健集團</span>
                    CardioReport<span className="text-blue-600 font-light">Pro</span>
                </h1>
                <p className="text-slate-500 text-sm font-bold tracking-wide mt-1 uppercase">Advanced CCTA Reporting System</p>
                </div>
            </div>
            <div className="flex gap-3">
                <button 
                    onClick={copyToClipboard}
                    className="flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg font-bold text-base hover:bg-blue-700 transition-all shadow-lg active:scale-95 border border-blue-700"
                >
                    <Clipboard className="w-5 h-5 mr-2" />
                    Copy Report
                </button>
            </div>
            </div>
        </header>

        <main className="max-w-[1600px] mx-auto px-4 sm:px-6 py-8 space-y-10 flex-grow">
            
            {/* 1. Procedure & General Info */}
            <section className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="bg-slate-50 px-8 py-5 border-b border-slate-200 flex items-center gap-4">
                    <div className="p-2 bg-blue-100 rounded-lg">
                        <Stethoscope className="w-6 h-6 text-blue-800" />
                    </div>
                    <h2 className="text-xl font-black text-slate-800 uppercase tracking-wide">Procedure & General Info</h2>
                </div>
                <div className="p-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                        {/* Basic Info */}
                        <div className="group">
                            <label className="block text-base font-bold text-slate-700 mb-2">Scan Mode</label>
                            <div className="relative">
                                <select 
                                    className={standardInputClass}
                                    value={generalInfo.scanMode} onChange={e => handleGeneralChange('scanMode', e.target.value)}
                                >
                                    <option value="Prospect">Prospect</option>
                                    <option value="Retrospect">Retrospect</option>
                                </select>
                            </div>
                        </div>
                        <div className="group">
                            <label className="block text-base font-bold text-slate-700 mb-2">Calcium Score</label>
                            <input 
                                type="number" 
                                className={standardInputClass}
                                value={generalInfo.calciumScore || ''} onChange={e => handleGeneralChange('calciumScore', e.target.value)} 
                            />
                            <span className="text-sm text-blue-700 font-bold mt-2 block min-h-[1.5rem]">{generalInfo.calciumText}</span>
                        </div>
                        <div className="group">
                            <label className="block text-base font-bold text-slate-700 mb-2">Dominance</label>
                            <select 
                                className={standardInputClass}
                                value={generalInfo.dominance} onChange={e => handleGeneralChange('dominance', e.target.value)}
                            >
                                <option value="Right-dominant右側">Right-dominant</option>
                                <option value="Left-dominant左側">Left-dominant</option>
                                <option value="Co-dominant">Co-dominant</option>
                            </select>
                        </div>

                        {/* Contrast */}
                        <div className="group">
                            <label className="block text-base font-bold text-slate-700 mb-2">Contrast Type</label>
                            <select 
                                className={standardInputClass}
                                value={generalInfo.contrastType} onChange={e => handleGeneralChange('contrastType', e.target.value)}
                            >
                                <option value="Ultravist370">Ultravist 370</option>
                                <option value="Xenetix350">Xenetix 350</option>
                            </select>
                        </div>
                        
                        <div className="group">
                            <label className="block text-base font-bold text-slate-700 mb-2">Volume (ml)</label>
                            <input type="number" className={standardInputClass} value={generalInfo.contrastVol} onChange={e => handleGeneralChange('contrastVol', e.target.value)} />
                        </div>
                        <div className="group">
                            <label className="block text-base font-bold text-slate-700 mb-2">Rate (ml/s)</label>
                            <input type="number" className={standardInputClass} value={generalInfo.contrastRate} onChange={e => handleGeneralChange('contrastRate', e.target.value)} />
                        </div>

                        {/* Medications Header */}
                        <div className="col-span-full pt-4 pb-2 border-b border-slate-200 flex items-center gap-2 mb-4 mt-2">
                            <Pill className="w-5 h-5 text-blue-600" />
                            <h3 className="text-lg font-black text-slate-700 uppercase tracking-wide">Medications</h3>
                        </div>

                        <div className="group">
                            <label className="block text-base font-bold text-slate-700 mb-2">NTG Dose</label>
                            <input className={standardInputClass} placeholder="e.g. 1 puff" value={generalInfo.meds_ntg} onChange={e => handleGeneralChange('meds_ntg', e.target.value)} />
                        </div>
                        <div className="group">
                            <label className="block text-base font-bold text-slate-700 mb-2">Esmolol (ml)</label>
                            <input className={standardInputClass} placeholder="ml" value={generalInfo.meds_esmolol} onChange={e => handleGeneralChange('meds_esmolol', e.target.value)} />
                        </div>
                        <div className="group">
                            <label className="block text-base font-bold text-slate-700 mb-2">Inderal Dose</label>
                            <input className={standardInputClass} placeholder="mg" value={generalInfo.meds_inderal} onChange={e => handleGeneralChange('meds_inderal', e.target.value)} />
                        </div>

                        {/* CABG Header */}
                        <div className="col-span-full pt-6 pb-2 border-b border-slate-200 flex items-center gap-2 mb-4">
                            <PencilRuler className="w-5 h-5 text-blue-600" />
                            <h3 className="text-lg font-black text-slate-700 uppercase tracking-wide">CABG History</h3>
                        </div>

                        <div className="col-span-full mb-2">
                            <div className="flex items-center">
                                <input 
                                    type="checkbox" 
                                    id="cabg" 
                                    className="h-6 w-6 text-blue-700 focus:ring-blue-600 border-gray-400 rounded cursor-pointer"
                                    checked={generalInfo.hasCabg} 
                                    onChange={e => handleGeneralChange('hasCabg', e.target.checked)} 
                                />
                                <label htmlFor="cabg" className="ml-3 block text-base font-bold text-slate-900 cursor-pointer select-none">Patient has history of CABG</label>
                            </div>
                        </div>

                        {generalInfo.hasCabg && GRAFT_OPTIONS.map(g => (
                            <div key={g.id} className="group animate-in fade-in slide-in-from-top-2 duration-300">
                                <label className="block text-base font-bold text-slate-700 mb-2">{g.label}</label>
                                <input className={standardInputClass} value={(cabgData as any)[g.id]} onChange={e => setCabgData(prev => ({...prev, [g.id]: e.target.value}))} />
                            </div>
                        ))}

                        {/* Morphology Header */}
                        <div className="col-span-full pt-6 pb-2 border-b border-slate-200 flex items-center gap-2 mb-4">
                            <Activity className="w-5 h-5 text-blue-600" />
                            <h3 className="text-lg font-black text-slate-700 uppercase tracking-wide">Morphology</h3>
                        </div>

                        <div className="col-span-full grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                                <label className="block text-base font-bold text-slate-700 mb-2">Cardiac Morphology (English)</label>
                                <input 
                                    className={standardInputClass}
                                    value={generalInfo.morphologyEn} 
                                    onChange={e => handleGeneralChange('morphologyEn', e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="block text-base font-bold text-slate-700 mb-2">Cardiac Morphology (Chinese)</label>
                                <input 
                                    className={standardInputClass}
                                    value={generalInfo.morphologyCn} 
                                    onChange={e => handleGeneralChange('morphologyCn', e.target.value)}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 2. Vessel Findings Table */}
            <section className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="bg-slate-50 px-8 py-5 border-b border-slate-200 flex items-center gap-4">
                    <div className="p-2 bg-blue-100 rounded-lg">
                        <Activity className="w-6 h-6 text-blue-800" />
                    </div>
                    <h2 className="text-xl font-black text-slate-800 uppercase tracking-wide">Vessel Findings</h2>
                </div>
                
                <div className="overflow-x-auto custom-scrollbar">
                    <table className="w-full table-fixed divide-y divide-slate-200">
                        <thead>
                            <tr className="bg-slate-100">
                                <th scope="col" className="px-2 py-4 text-left text-sm font-extrabold text-slate-800 uppercase tracking-wider w-[4%] border-b-2 border-slate-300">#</th>
                                <th scope="col" className="px-2 py-4 text-left text-sm font-extrabold text-slate-800 uppercase tracking-wider w-[8%] border-b-2 border-slate-300">Artery</th>
                                <th scope="col" className="px-2 py-4 text-left text-sm font-extrabold text-slate-800 uppercase tracking-wider w-[12%] border-b-2 border-slate-300">Plaque</th>
                                <th scope="col" className="px-2 py-4 text-left text-sm font-extrabold text-slate-800 uppercase tracking-wider w-[15%] border-b-2 border-slate-300">Stenosis</th>
                                <th scope="col" className="px-2 py-4 text-left text-sm font-extrabold text-slate-800 uppercase tracking-wider w-[20%] border-b-2 border-slate-300">Risk Features</th>
                                <th scope="col" className="px-2 py-4 text-left text-sm font-extrabold text-slate-800 uppercase tracking-wider w-[18%] border-b-2 border-slate-300">Bridge (cm)</th>
                                <th scope="col" className="px-2 py-4 text-left text-sm font-extrabold text-slate-800 uppercase tracking-wider w-[15%] border-b-2 border-slate-300">Stent</th>
                                <th scope="col" className="px-2 py-4 text-center text-sm font-extrabold text-slate-800 uppercase tracking-wider w-[8%] border-b-2 border-slate-300">Artifact</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-200">
                            {VESSEL_LIST
                                .filter(v => !hiddenIds.includes(v.id))
                                .map((v) => {
                                const d = vesselData[v.id];
                                const hasData = d.stenosis !== '0' || d.calcification || d.stent;
                                return (
                                    <tr key={v.id} className={`hover:bg-blue-50 transition-colors ${hasData ? 'bg-amber-50' : ''}`}>
                                        <td className="px-2 py-4 whitespace-nowrap text-base font-bold text-slate-500 align-top">{v.id}</td>
                                        <td className="px-2 py-4 text-base font-black text-slate-800 align-top" title={v.en}>
                                            <div className="truncate">{v.abbr}</div>
                                        </td>
                                        <td className="px-2 py-4 whitespace-nowrap align-top">
                                            <div className="flex flex-col gap-2">
                                                <label className="inline-flex items-center cursor-pointer">
                                                    <input type="checkbox" className="rounded text-blue-600 focus:ring-blue-600 border-slate-400 h-5 w-5" checked={d.calcification} onChange={e => handleVesselChange(v.id, 'calcification', e.target.checked)} />
                                                    <span className="ml-2.5 text-sm font-bold text-slate-700">Calc</span>
                                                </label>
                                                <label className="inline-flex items-center cursor-pointer">
                                                    <input type="checkbox" className="rounded text-blue-600 focus:ring-blue-600 border-slate-400 h-5 w-5" checked={d.softPlaque} onChange={e => handleVesselChange(v.id, 'softPlaque', e.target.checked)} />
                                                    <span className="ml-2.5 text-sm font-bold text-slate-700">Soft</span>
                                                </label>
                                            </div>
                                        </td>
                                        <td className="px-2 py-4 whitespace-nowrap align-top">
                                            <div className="relative w-full">
                                                <select 
                                                    className={`${standardInputClass} py-2.5 ${d.stenosis !== '0' ? 'text-red-700 border-red-300 bg-red-50' : 'text-slate-700'}`}
                                                    value={d.stenosis} onChange={e => handleVesselChange(v.id, 'stenosis', e.target.value)}
                                                >
                                                    {STENOSIS_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                                                </select>
                                            </div>
                                        </td>
                                        <td className="px-2 py-4 align-top">
                                            <div className="flex flex-col space-y-2">
                                                {Object.entries(RISK_FEATURE_LABELS).map(([key, label]) => (
                                                    <label key={key} className="inline-flex items-center group cursor-pointer" title={label.cn}>
                                                        <input 
                                                            type="checkbox" 
                                                            className="rounded text-red-600 focus:ring-red-500 border-slate-400 h-4 w-4 shrink-0"
                                                            checked={(d as any)[key]} 
                                                            onChange={e => handleVesselChange(v.id, key as keyof VesselData, e.target.checked)}
                                                        />
                                                        <span className="ml-2 text-sm font-semibold text-slate-600 group-hover:text-red-700 leading-tight truncate">{label.label}</span>
                                                    </label>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="px-2 py-4 whitespace-nowrap align-top">
                                            <div className="flex space-x-2 w-full">
                                                <div className="relative flex-1">
                                                    <input 
                                                        className={`${standardInputClass} w-full text-center py-2.5 px-1`} 
                                                        placeholder="L" value={d.bridgeLength} onChange={e => handleVesselChange(v.id, 'bridgeLength', e.target.value)} 
                                                    />
                                                </div>
                                                <div className="relative flex-1">
                                                    <input 
                                                        className={`${standardInputClass} w-full text-center py-2.5 px-1`} 
                                                        placeholder="D" value={d.bridgeDepth} onChange={e => handleVesselChange(v.id, 'bridgeDepth', e.target.value)} 
                                                    />
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-2 py-4 whitespace-nowrap align-top">
                                            <div className="flex flex-col w-full">
                                                <label className="inline-flex items-center mb-2 cursor-pointer">
                                                    <input type="checkbox" className="rounded text-blue-600 focus:ring-blue-600 border-slate-400 h-5 w-5" checked={d.stent} onChange={e => handleVesselChange(v.id, 'stent', e.target.checked)} />
                                                    <span className="ml-2.5 text-sm font-bold text-slate-800">Stent</span>
                                                </label>
                                                {d.stent && (
                                                    <select 
                                                        className={`${standardInputClass} py-2.5 w-full`} 
                                                        value={d.stentStenosis} onChange={e => handleVesselChange(v.id, 'stentStenosis', e.target.value)}
                                                    >
                                                        {STENT_STENOSIS_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                                                    </select>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-2 py-4 text-center align-top">
                                            <input type="checkbox" className="rounded text-amber-500 focus:ring-amber-500 border-slate-400 h-5 w-5 cursor-pointer" checked={d.motionArtifact} onChange={e => handleVesselChange(v.id, 'motionArtifact', e.target.checked)} />
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* 3. Results Section (Vertical Layout) */}
            <div className="space-y-8">
                
                {/* Auto Score Card */}
                <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
                    <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
                        {/* Score Display */}
                        <div className="flex-1 flex items-center justify-center lg:justify-start gap-6">
                            <div className="p-4 bg-blue-50 rounded-full shrink-0">
                                <Calculator className="w-8 h-8 text-blue-700" />
                            </div>
                            <div className="text-center lg:text-left">
                                <h3 className="text-lg font-black text-slate-500 uppercase tracking-wider mb-1">Auto CAD-RADS 2.0</h3>
                                <div className="text-4xl font-extrabold text-blue-800 tracking-tight whitespace-nowrap">
                                    {generalInfo.cadRadsAuto || '--'}
                                </div>
                            </div>
                        </div>
                        
                        {/* Manual Override Input */}
                        <div className="w-full lg:w-3/5">
                            <label className="block text-sm font-black text-slate-500 uppercase tracking-wider mb-2">Manual Override</label>
                            <input 
                                className={standardInputClass}
                                placeholder="Enter score manually..."
                                value={generalInfo.cadRadsManual} 
                                onChange={e => handleGeneralChange('cadRadsManual', e.target.value)}
                            />
                        </div>
                    </div>
                </section>

                {/* Generated Report Textarea */}
                <section className="bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col">
                    <div className="bg-slate-50 px-8 py-5 border-b border-slate-200 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="p-2 bg-blue-100 rounded-lg">
                                <FileText className="w-6 h-6 text-blue-800" />
                            </div>
                            <h2 className="text-xl font-black text-slate-800 uppercase tracking-wide">Generated Report</h2>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={copyToClipboard} className="text-blue-700 hover:text-blue-900 text-sm font-bold uppercase tracking-wider flex items-center bg-blue-50 px-4 py-2 rounded-lg border border-blue-200 transition-colors">
                                Copy <ChevronRight className="w-4 h-4 ml-1" />
                            </button>
                        </div>
                    </div>
                    <div className="p-0 relative">
                        <textarea 
                            ref={textareaRef}
                            className="w-full resize-none p-8 font-mono text-base leading-7 text-slate-900 bg-white border-0 focus:ring-0 outline-none overflow-hidden min-h-[300px]"
                            value={generatedReport}
                            onChange={(e) => setGeneratedReport(e.target.value)}
                            placeholder="Complete the form above to generate the report..."
                        />
                    </div>
                </section>
            </div>
            
            {/* 4. Anatomy Map (Bottom) */}
            <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-10 flex flex-col items-center">
                <h3 className="text-xl font-black text-slate-800 mb-10 uppercase tracking-widest border-b-4 border-blue-600 pb-3">Coronary Anatomy Map</h3>
                <div className="w-full max-w-2xl transform scale-110 origin-top">
                    <CoronaryMap vesselData={vesselData} hiddenIds={hiddenIds} />
                </div>
                <div className="mt-12 p-5 bg-slate-50 rounded-xl border border-slate-200 text-sm font-bold text-slate-600 w-full max-w-2xl">
                    <div className="flex justify-center gap-10">
                        <div className="flex items-center gap-3">
                            <span className="w-4 h-4 rounded-full bg-red-500 ring-4 ring-red-100 block"></span> 
                            <span>Significant Stenosis / Plaque</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="w-4 h-4 rounded-full bg-slate-300 ring-4 ring-slate-100 block"></span> 
                            <span>Normal Segment</span>
                        </div>
                    </div>
                </div>
            </section>
        </main>

        <footer className="py-8 text-center bg-white border-t border-slate-200">
            <p className="text-slate-400 font-bold text-sm tracking-widest uppercase">Yaping Liu</p>
        </footer>
      </div>

      {/* --- Print Layout (Visible Only When Printing) --- */}
      <div className="print-only">
          <div className="p-8 max-w-4xl mx-auto">
              <div className="flex items-center justify-between border-b-2 border-slate-900 pb-4 mb-6">
                  <div>
                      <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Coronary CT Angiography</h1>
                      <p className="text-sm font-bold text-slate-600">行健集團 CardioReport Pro</p>
                  </div>
                  <div className="text-right">
                       <p className="text-sm font-bold text-slate-500">Date: {new Date().toLocaleDateString()}</p>
                  </div>
              </div>
              
              <div className="font-mono text-sm leading-relaxed whitespace-pre-wrap text-slate-900 mb-8">
                  {generatedReport}
              </div>

              <div className="mt-8 pt-8 border-t border-slate-300 break-inside-avoid">
                  <h2 className="text-lg font-bold text-slate-900 mb-6 uppercase text-center">Coronary Anatomy Map</h2>
                  <div className="flex justify-center">
                       <div className="w-[300px]">
                           <CoronaryMap vesselData={vesselData} hiddenIds={hiddenIds} />
                       </div>
                  </div>
              </div>
          </div>
      </div>

    </div>
  );
}
