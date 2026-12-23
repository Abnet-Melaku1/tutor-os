"use client";

import React, { useState, useEffect } from 'react';
import { api, DEMO_LEARNER_ID, errorText } from '@/lib/api';


type MapNode = {
  id: string;
  name: string;
  description: string;
  mastery: string;
  confidence: number;
  x?: number;
  y?: number;
};

type MapEdge = {
  conceptId: string;
  prerequisiteId: string;
};

export default function KnowledgePage() {
  const [error, setError] = useState('');
  
  const [scale, setScale] = useState(1);
  const [nodes, setNodes] = useState<MapNode[]>([]);
  const [edges, setEdges] = useState<MapEdge[]>([]);

  useEffect(() => {
    api<{ nodes: MapNode[]; edges: MapEdge[] }>(`/knowledge/map/${DEMO_LEARNER_ID}`)
      .then(data => {
        // Compute circular layout coordinates
        const n = data.nodes.length;
        const positionedNodes = data.nodes.map((node, i) => {
          const angle = (i / n) * Math.PI * 2;
          const r = 25; // radius in percentage (from center)
          return {
            ...node,
            x: 50 + r * Math.cos(angle),
            y: 50 + r * Math.sin(angle)
          };
        });
        setNodes(positionedNodes);
        setEdges(data.edges);
      })
      .catch(err => setError(errorText(err)));
  }, []);

  const getNodeCoords = (id: string) => {
    const node = nodes.find(n => n.id === id);
    return node ? { x: node.x, y: node.y } : null;
  };

  const getStyleForMastery = (mastery: string) => {
    switch (mastery) {
      case 'MASTERED':
        return { wrapper: 'border-secondary bg-secondary/10 text-secondary-fixed', icon: 'timeline', label: 'Mastered' };
      case 'LEARNING':
        return { wrapper: 'border-2 border-primary bg-primary-container/20 text-primary shadow-[0_0_20px_rgba(247,189,102,0.15)]', icon: 'star', label: 'Current Focus', isFocus: true };
      case 'FADING':
        return { wrapper: 'border-error bg-error/15 text-error-container', icon: 'priority_high', label: 'Fading', isFading: true, shadow: '0 0 15px rgba(255, 180, 171, 0.2)' };
      default:
        return { wrapper: 'border-outline-variant bg-transparent text-on-surface-variant opacity-70', icon: 'radio_button_unchecked', label: 'Uncharted' };
    }
  };
  
  return (
    <div className="flex-1 relative overflow-hidden bg-background h-[calc(100vh)]">
      {/* Top Controls Overlay */}
      <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-start z-40 pointer-events-none">
        <div className="pointer-events-auto">
          <h2 className="font-headline-md text-headline-md text-on-background">Knowledge Map</h2>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 italic font-tutor-voice">&quot;A landscape of continuous change.&quot;</p>
        </div>
        <div className="flex gap-4 pointer-events-auto">
          <div className="bg-surface-container border border-outline-variant rounded-lg p-2 flex gap-2">
            <button 
              className="p-2 rounded hover:bg-surface-container-high text-on-surface-variant" 
              onClick={() => setScale(s => Math.max(0.5, s - 0.2))}
              title="Zoom Out"
            >
              <span className="material-symbols-outlined">remove</span>
            </button>
            <button 
              className="p-2 rounded hover:bg-surface-container-high text-on-surface-variant" 
              onClick={() => setScale(1)}
              title="Reset View"
            >
              <span className="material-symbols-outlined">filter_center_focus</span>
            </button>
            <button 
              className="p-2 rounded hover:bg-surface-container-high text-on-surface-variant" 
              onClick={() => setScale(s => Math.min(2, s + 0.2))}
              title="Zoom In"
            >
              <span className="material-symbols-outlined">add</span>
            </button>
          </div>
        </div>
      </div>
      
      {error && <p role="alert" className="absolute inset-x-0 top-1/2 text-center text-error z-40">{error}</p>}

      {/* Legend Overlay */}
      <div className="absolute bottom-6 left-6 z-40 pointer-events-auto">
        <div className="bg-surface-container border border-outline-variant p-4 rounded-lg max-w-[200px]">
          <h3 className="font-label-md text-label-md text-on-surface mb-3 border-b border-outline-variant pb-2">Cartography Legend</h3>
          <ul className="flex flex-col gap-3">
            <li className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full border border-secondary bg-secondary/10"></div>
              <span className="font-body-sm text-body-sm text-on-surface-variant">Mastered Path</span>
            </li>
            <li className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full border border-primary-container bg-primary-container/10"></div>
              <span className="font-body-sm text-body-sm text-on-surface-variant">Current Focus</span>
            </li>
            <li className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full border border-error bg-error/15" style={{ boxShadow: "0 0 8px rgba(255, 180, 171, 0.2)" }}></div>
              <span className="font-body-sm text-body-sm text-on-surface-variant">Fading Memory</span>
            </li>
            <li className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full border border-outline-variant"></div>
              <span className="font-body-sm text-body-sm text-on-surface-variant">Uncharted</span>
            </li>
          </ul>
        </div>
      </div>
      
      {/* The Map Area */}
      <div className="relative w-full h-screen overflow-hidden">
        {/* Background Texture (Subtle grid/parchment feel) */}
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "radial-gradient(#d4c4b2 1px, transparent 1px)", backgroundSize: "32px 32px" }}></div>
        
        <div 
          className="absolute transform-origin-center transition-transform duration-100 ease-out w-[200vw] h-[200vh] left-[-50vw] top-[-50vh]" 
          style={{ transform: `scale(${scale})` }}
        >
          {/* SVG lines connecting nodes */}
          <svg className="absolute inset-0 w-full h-full" style={{ pointerEvents: "none" }}>
            {edges.map((edge, i) => {
              const start = getNodeCoords(edge.prerequisiteId);
              const end = getNodeCoords(edge.conceptId);
              if (!start || !end) return null;
              return (
                <line
                  key={i}
                  className="stroke-outline-variant stroke-[1.5px]"
                  strokeDasharray="4 4"
                  x1={`${start.x}%`}
                  y1={`${start.y}%`}
                  x2={`${end.x}%`}
                  y2={`${end.y}%`}
                />
              );
            })}
          </svg>
          
          {/* Concept Nodes */}
          {nodes.map(node => {
            const style = getStyleForMastery(node.mastery);
            return (
              <div 
                key={node.id} 
                className={`absolute -translate-x-1/2 -translate-y-1/2 ${style.isFocus ? 'z-20' : 'z-10'}`}
                style={{ top: `${node.y}%`, left: `${node.x}%` }}
              >
                <div 
                  className={`border rounded-xl p-4 flex flex-col items-center justify-center min-w-[140px] relative ${style.wrapper}`}
                  style={style.shadow ? { boxShadow: style.shadow, animation: style.isFading ? "pulse-fade 3s infinite alternate" : undefined } : undefined}
                >
                  {style.isFocus && (
                    <span className="absolute -top-3 -right-3 flex h-6 w-6">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-6 w-6 bg-primary text-on-primary items-center justify-center">
                        <span className="material-symbols-outlined text-[14px]">star</span>
                      </span>
                    </span>
                  )}
                  {style.isFading && (
                    <span className="absolute -top-2 -right-2 flex h-5 w-5 bg-error rounded-full text-on-error items-center justify-center">
                      <span className="material-symbols-outlined text-[14px]">priority_high</span>
                    </span>
                  )}
                  
                  <span className="material-symbols-outlined mb-2">{style.icon}</span>
                  <span className="font-label-md text-label-md font-bold">{node.name}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
