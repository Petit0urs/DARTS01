import React, { useRef, useState } from 'react';
import { SEGMENT_ORDER, DARTBOARD_COLORS } from '../constants';
import { Multiplier } from '../types';

interface SimplifiedDartboardProps {
  onSegmentClick: (value: number, multiplier: Multiplier) => void;
  width?: number;
  height?: number;
}

const SimplifiedDartboard: React.FC<SimplifiedDartboardProps> = ({ onSegmentClick, width = 340, height = 340 }) => {
  const radius = 150;
  const centerX = 170;
  const centerY = 170;
  const bullRadius = 35;

  // Interaction State
  const [interaction, setInteraction] = useState<{
    state: 'IDLE' | 'PRESSING' | 'MENU_OPEN';
    segment: number | null;
    startX: number;
    startY: number;
    currentY: number;
    currentX: number;
    multiplier: Multiplier;
  }>({
    state: 'IDLE',
    segment: null,
    startX: 0,
    startY: 0,
    currentY: 0,
    currentX: 0,
    multiplier: Multiplier.SINGLE
  });

  const longPressTimeoutRef = useRef<number | null>(null);

  // --- Logic ---

  const handlePointerDown = (e: React.PointerEvent, segmentValue: number) => {
    e.preventDefault();
    e.stopPropagation();
    
    const target = e.currentTarget;
    target.setPointerCapture(e.pointerId);

    const startX = e.clientX;
    const startY = e.clientY;

    // Default multiplier depends on segment type for initial state
    setInteraction({
      state: 'PRESSING',
      segment: segmentValue,
      startX,
      startY,
      currentY: startY,
      currentX: startX,
      multiplier: Multiplier.SINGLE
    });

    // Start Timer for Long Press (Menu)
    longPressTimeoutRef.current = window.setTimeout(() => {
      setInteraction(prev => ({
        ...prev,
        state: 'MENU_OPEN',
        multiplier: prev.segment === 25 ? Multiplier.DOUBLE : Multiplier.SINGLE
      }));
    }, 200); 
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (interaction.state === 'IDLE') return;

    const currentY = e.clientY;
    const currentX = e.clientX;

    if (interaction.state === 'PRESSING') {
      // Logic to cancel tap if moved too far? 
    } else if (interaction.state === 'MENU_OPEN') {
      let newMultiplier = Multiplier.SINGLE;

      if (interaction.segment === 25) {
        // --- BULLSEYE LOGIC (Concentric) ---
        const dx = currentX - interaction.startX;
        const dy = currentY - interaction.startY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        const bullThreshold = 40; 
        
        if (dist > bullThreshold) {
          newMultiplier = Multiplier.SINGLE; // Outer Bull (25)
        } else {
          newMultiplier = Multiplier.DOUBLE; // Inner Bull (50)
        }

      } else {
        // --- STANDARD SEGMENT LOGIC (Drag direction relative to click) ---
        
        const rect = e.currentTarget.getBoundingClientRect();
        const boardCenterX = rect.left + (rect.width / 2);
        const boardCenterY = rect.top + (rect.height / 2);

        // Distance from Board Center at Start of Click
        const distStart = Math.hypot(interaction.startX - boardCenterX, interaction.startY - boardCenterY);
        // Distance from Board Center Now
        const distCurr = Math.hypot(currentX - boardCenterX, currentY - boardCenterY);

        const deltaDist = distCurr - distStart; // Positive = Dragged Outward, Negative = Dragged Inward
        const threshold = 30;

        if (deltaDist > threshold) {
          newMultiplier = Multiplier.DOUBLE; // Outer Ring
        } else if (deltaDist < -threshold) {
          newMultiplier = Multiplier.TRIPLE; // Inner Ring
        } else {
          newMultiplier = Multiplier.SINGLE;
        }
      }

      setInteraction(prev => ({
        ...prev,
        currentY,
        currentX,
        multiplier: newMultiplier
      }));
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (longPressTimeoutRef.current) {
      clearTimeout(longPressTimeoutRef.current);
      longPressTimeoutRef.current = null;
    }

    const target = e.currentTarget;
    target.releasePointerCapture(e.pointerId);

    if (interaction.state === 'PRESSING') {
      // Tap detected (released before timer) -> SINGLE
      if (interaction.segment !== null) {
        onSegmentClick(interaction.segment, Multiplier.SINGLE);
      }
    } else if (interaction.state === 'MENU_OPEN') {
      // Menu selection confirmed
      if (interaction.segment !== null) {
        onSegmentClick(interaction.segment, interaction.multiplier);
      }
    }

    setInteraction({
      state: 'IDLE',
      segment: null,
      startX: 0,
      startY: 0,
      currentY: 0,
      currentX: 0,
      multiplier: Multiplier.SINGLE
    });
  };

  // --- SVG Paths ---

  const getCoordinatesForAngle = (angle: number, r: number) => {
    const radian = (angle - 90) * (Math.PI / 180);
    return {
      x: centerX + r * Math.cos(radian),
      y: centerY + r * Math.sin(radian),
    };
  };

  const createSlicePath = (index: number) => {
    const anglePerSlice = 360 / 20;
    const startAngle = index * anglePerSlice - anglePerSlice / 2;
    const endAngle = startAngle + anglePerSlice;
    const start = getCoordinatesForAngle(startAngle, radius);
    const end = getCoordinatesForAngle(endAngle, radius);
    const innerStart = getCoordinatesForAngle(startAngle, bullRadius);
    const innerEnd = getCoordinatesForAngle(endAngle, bullRadius);

    return `
      M ${innerStart.x} ${innerStart.y}
      L ${start.x} ${start.y}
      A ${radius} ${radius} 0 0 1 ${end.x} ${end.y}
      L ${innerEnd.x} ${innerEnd.y}
      A ${bullRadius} ${bullRadius} 0 0 0 ${innerStart.x} ${innerStart.y}
      Z
    `;
  };

  // --- Pokéball Menu Component ---
  const PokeballMenu = () => {
    const menuSize = 220;
    const half = menuSize / 2;
    const centerBtnSize = 64;
    
    // OFFSET VERTICAL (220px ~ 5.5cm au-dessus du doigt)
    const yOffset = 220;
    // OFFSET HORIZONTAL (40px à gauche)
    const xOffset = 40;
    
    const padding = 20;
    const vbSize = menuSize + (padding * 2);

    const segment = interaction.segment || 0;
    const isBull = segment === 25;

    // --- BULLSEYE MENU RENDER ---
    if (isBull) {
        const isInner = interaction.multiplier === Multiplier.DOUBLE;
        const innerColor = isInner ? '#e11d48' : '#9f1239'; 
        const outerColor = !isInner ? '#10b981' : '#065f46';
        
        const scaleInner = isInner ? 1.15 : 1;
        const scaleOuter = !isInner ? 1.05 : 1;

        return (
            <div 
                className="fixed z-50 pointer-events-none drop-shadow-2xl animate-pop-in"
                style={{ 
                    left: interaction.startX - xOffset, 
                    top: interaction.startY - yOffset, 
                    transform: 'translate(-50%, -50%)' 
                }}
            >
                <svg width={menuSize} height={menuSize} viewBox={`0 0 ${vbSize} ${vbSize}`} style={{overflow: 'visible'}}>
                    <g transform={`translate(${padding}, ${padding})`}>
                        <circle 
                            cx={half} cy={half} r={half - 2}
                            fill={outerColor}
                            stroke="#1e293b" strokeWidth="4"
                            style={{ transformOrigin: 'center', transform: `scale(${scaleOuter})`, transition: 'transform 0.1s' }}
                        />
                        <circle 
                            cx={half} cy={half} r={half * 0.45}
                            fill={innerColor}
                            stroke="#1e293b" strokeWidth="4"
                            style={{ transformOrigin: 'center', transform: `scale(${scaleInner})`, transition: 'transform 0.1s' }}
                        />
                        <text x={half} y={half * 0.25} textAnchor="middle" fill="white" fontWeight="900" fontSize="24" style={{opacity: !isInner ? 1 : 0.6}}>25</text>
                        <text x={half} y={half + 9} textAnchor="middle" fill="white" fontWeight="900" fontSize="32" style={{opacity: isInner ? 1 : 0.9}}>50</text>
                    </g>
                </svg>
            </div>
        );
    }

    // --- STANDARD MENU RENDER (ROTATED) ---
    const segmentIndex = SEGMENT_ORDER.indexOf(segment);
    const rotationAngle = segmentIndex !== -1 ? segmentIndex * 18 : 0;
    const isBlackSegment = segmentIndex % 2 === 0;

    const valDouble = segment * 2;
    const valTriple = segment * 3;
    const valSingle = segment;

    const isDouble = interaction.multiplier === Multiplier.DOUBLE;
    const isTriple = interaction.multiplier === Multiplier.TRIPLE;
    const isSingle = interaction.multiplier === Multiplier.SINGLE;

    const palette = isBlackSegment 
        ? { active: '#f43f5e', inactive: '#881337' }
        : { active: '#22c55e', inactive: '#14532d' };

    const colorTop = isDouble ? palette.active : palette.inactive;
    const colorBottom = isTriple ? palette.active : palette.inactive;
    const colorCenter = isSingle ? '#f8fafc' : '#94a3b8';
    
    const scaleTop = isDouble ? 1.05 : 1;
    const scaleBottom = isTriple ? 1.05 : 1;
    const scaleCenter = isSingle ? 1.15 : 1;

    const textYTop = half * 0.35; 
    const textYBottom = half * 1.65;

    return (
      <div 
        className="fixed z-50 pointer-events-none drop-shadow-2xl animate-pop-in"
        style={{ 
            left: interaction.startX - xOffset, 
            top: interaction.startY - yOffset, 
            transform: `translate(-50%, -50%) rotate(${rotationAngle}deg)` 
        }}
      >
        <svg width={menuSize} height={menuSize} viewBox={`0 0 ${vbSize} ${vbSize}`} style={{overflow: 'visible'}}>
           <g transform={`translate(${padding}, ${padding})`}>
               <path 
                 d={`M 0 ${half} A ${half} ${half} 0 0 1 ${menuSize} ${half} Z`} 
                 fill={colorTop}
                 stroke="#1e293b" strokeWidth="4"
                 style={{ transformOrigin: 'center', transform: `scale(${scaleTop})`, transition: 'transform 0.15s cubic-bezier(0.34, 1.56, 0.64, 1)' }}
               />
               <g style={{ transformBox: 'fill-box', transformOrigin: 'center', transform: `rotate(${-rotationAngle}deg)` }}>
                   <text x={half} y={textYTop} textAnchor="middle" fill="white" fontWeight="900" fontSize="32" style={{textShadow: '0 2px 4px rgba(0,0,0,0.3)'}}>{valDouble}</text>
               </g>

               <path 
                 d={`M 0 ${half} A ${half} ${half} 0 0 0 ${menuSize} ${half} Z`} 
                 fill={colorBottom}
                 stroke="#1e293b" strokeWidth="4"
                 style={{ transformOrigin: 'center', transform: `scale(${scaleBottom})`, transition: 'transform 0.15s cubic-bezier(0.34, 1.56, 0.64, 1)' }}
               />
               <g style={{ transformBox: 'fill-box', transformOrigin: 'center', transform: `rotate(${-rotationAngle}deg)` }}>
                    <text x={half} y={textYBottom} textAnchor="middle" fill="white" fontWeight="900" fontSize="32" dominantBaseline="hanging" style={{textShadow: '0 2px 4px rgba(0,0,0,0.3)'}}>{valTriple}</text>
               </g>
               
               <rect x="2" y={half - 6} width={menuSize - 4} height="12" fill="#1e293b" />

               <circle 
                 cx={half} cy={half} r={centerBtnSize / 2} 
                 fill={colorCenter} 
                 stroke="#1e293b" strokeWidth="4"
                 style={{ transformOrigin: 'center', transform: `scale(${scaleCenter})`, transition: 'transform 0.15s cubic-bezier(0.34, 1.56, 0.64, 1)' }}
               />
               <g style={{ transformBox: 'fill-box', transformOrigin: 'center', transform: `rotate(${-rotationAngle}deg)` }}>
                    <text x={half} y={half + 9} textAnchor="middle" fill="#0f172a" fontWeight="900" fontSize="26">
                        {valSingle}
                    </text>
               </g>
           </g>
        </svg>

        <div 
            className="absolute top-full left-1/2 mt-4 bg-slate-900/90 text-white px-3 py-1 rounded-full text-xs font-mono whitespace-nowrap border border-slate-700 pointer-events-none shadow-lg z-50"
            style={{ 
                transform: `translateX(-50%) rotate(${-rotationAngle}deg)` 
            }}
        >
           {isDouble && `DOUBLE (Extérieur)`}
           {isTriple && `TRIPLE (Intérieur)`}
           {isSingle && `SIMPLE`}
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex justify-center items-center drop-shadow-2xl select-none touch-none">
      
      {interaction.state === 'MENU_OPEN' && <PokeballMenu />}

      <svg 
        width={width} 
        height={height} 
        viewBox="0 0 340 340" 
        className="touch-none"
        onPointerMove={handlePointerMove} 
      >
        <circle cx={centerX} cy={centerY} r={170} fill="#0f172a" />

        {SEGMENT_ORDER.map((value, index) => {
          const isEven = index % 2 === 0;
          const color = isEven ? DARTBOARD_COLORS.black : DARTBOARD_COLORS.white;
          const angle = index * (360 / 20) - 90;
          const textPos = getCoordinatesForAngle(angle + 90, 162);
          
          const isActive = interaction.segment === value;

          return (
            <g 
                key={value} 
                onPointerDown={(e) => handlePointerDown(e, value)}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className="cursor-pointer"
                style={{ opacity: (interaction.state !== 'IDLE' && !isActive) ? 0.3 : 1 }}
            >
              <path
                d={createSlicePath(index)}
                fill={isActive && interaction.state !== 'IDLE' ? '#3b82f6' : color}
                stroke="#334155"
                strokeWidth="1"
              />
              <text
                x={textPos.x}
                y={textPos.y}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="#94a3b8"
                fontSize="16"
                fontWeight="bold"
                className="pointer-events-none select-none"
                transform={`rotate(${angle + 90}, ${textPos.x}, ${textPos.y})`}
              >
                {value}
              </text>
            </g>
          );
        })}

        <circle
          cx={centerX}
          cy={centerY}
          r={bullRadius}
          fill={interaction.segment === 25 && interaction.state !== 'IDLE' ? '#3b82f6' : DARTBOARD_COLORS.red}
          stroke="#fff"
          strokeWidth="2"
          onPointerDown={(e) => handlePointerDown(e, 25)}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="cursor-pointer"
          style={{ opacity: (interaction.state !== 'IDLE' && interaction.segment !== 25) ? 0.3 : 1 }}
        />
        <text
          x={centerX}
          y={centerY}
          textAnchor="middle"
          dominantBaseline="middle"
          fill="#fff"
          fontSize="12"
          fontWeight="bold"
          className="pointer-events-none select-none"
        >
          BULL
        </text>
      </svg>
    </div>
  );
};

export default SimplifiedDartboard;