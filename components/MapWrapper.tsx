"use client";

import dynamic from 'next/dynamic';

// Di sinilah kita melakukan dynamic import yang tadinya bikin error
const MapComponent = dynamic(() => import('./MapComponent'), { 
  ssr: false, 
  loading: () => (
    <div className="h-80 bg-slate-100 animate-pulse flex items-center justify-center rounded-2xl text-slate-400">
      Loading Map...
    </div>
  )
});

export default function MapWrapper({ points }: { points: any[] }) {
  return <MapComponent points={points} />;
}