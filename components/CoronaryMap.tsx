import React from 'react';
import { VesselData } from '../types';

interface CoronaryMapProps {
    vesselData: Record<string, VesselData>;
    hiddenIds?: string[];
}

const CoronaryMap: React.FC<CoronaryMapProps> = ({ vesselData, hiddenIds = [] }) => {
    // Helper to check if a segment is active (has significant stenosis or plaque)
    const isActive = (id: string) => {
        const d = vesselData[id];
        if (!d) return false;
        // Logic: Highlight if calcification, soft plaque, stent, or significant stenosis
        return d.calcification || d.softPlaque || d.stent || (d.stenosis !== '0' && d.stenosis !== 'non-diagnostic');
    };

    const getStrokeColor = (active: boolean) => active ? '#ef4444' : '#cbd5e1'; // red-500 : slate-300
    const getStrokeWidth = (active: boolean) => active ? '14' : '12';

    const Path = ({ id, d }: { id: string; d: string }) => {
        if (hiddenIds.includes(id)) return null;

        const active = isActive(id);
        return (
            <path 
                id={`v-${id}`} 
                d={d} 
                fill="none"
                stroke={getStrokeColor(active)}
                strokeWidth={getStrokeWidth(active)}
                strokeLinecap="round"
                className={`transition-all duration-300 ease-in-out hover:stroke-blue-600 hover:stroke-[16] cursor-pointer ${active ? 'filter drop-shadow-md' : ''}`}
            />
        );
    };

    const Label = ({ x, y, text }: { x: string; y: string; text: string }) => (
        <text x={x} y={y} className="text-[12px] font-black fill-slate-700 select-none pointer-events-none drop-shadow-sm">{text}</text>
    );

    return (
        <div className="w-full flex justify-center py-8 bg-white rounded-xl">
            <svg viewBox="0 0 400 350" className="w-full max-w-[400px] h-auto overflow-visible">
                <defs>
                    <filter id="glow">
                        <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
                        <feMerge>
                            <feMergeNode in="coloredBlur"/>
                            <feMergeNode in="SourceGraphic"/>
                        </feMerge>
                    </filter>
                </defs>
                
                {/* Background Heart Outline (Abstract) */}
                <path d="M100,100 Q200,0 300,100 Q350,200 200,340 Q50,200 100,100" fill="#f1f5f9" stroke="#e2e8f0" strokeWidth="2" />

                {/* LCA Main Stem (LM) #5 */}
                <Path id="5" d="M180,60 L160,80" />
                <text x="160" y="60" className="text-[12px] font-black fill-slate-800">LM</text>

                {/* LAD System */}
                <Path id="6" d="M160,80 L160,130" />
                <Path id="7" d="M160,130 L170,200" />
                <Path id="8" d="M170,200 L190,280" />
                {/* D1 #9 - Moved to right side, originating at end of Prox LAD (160,130) */}
                <Path id="9" d="M160,130 L195,150" />
                {/* D2 #10 - Moved lower near distal LAD start */}
                <Path id="10" d="M168,190 L205,215" />

                {/* LCX System */}
                <Path id="11" d="M160,80 L220,90" />
                <Path id="12" d="M200,87 L240,140" />
                <Path id="13" d="M220,90 L260,110" />
                <Path id="14" d="M240,100 L270,150" />
                <Path id="15" d="M260,110 L280,160" />
                <Path id="18" d="M260,110 L300,120" />
                <Path id="17" d="M160,80 L190,120" />

                {/* RCA System */}
                <Path id="1" d="M120,60 Q80,80 80,120" />
                <Path id="2" d="M80,120 Q80,180 100,220" />
                <Path id="3" d="M100,220 L140,240" />
                <Path id="4" d="M140,240 L160,290" />
                <Path id="16" d="M140,240 L180,250" />

                {/* Labels */}
                <Label x="175" y="105" text="LAD" />
                <Label x="235" y="85" text="LCX" />
                <Label x="55" y="105" text="RCA" />
            </svg>
        </div>
    );
};

export default CoronaryMap;