import React from 'react';

export default function Loading() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        {/* Spinner Bulat */}
        <div className="w-12 h-12 border-4 border-slate-200 border-t-green-700 rounded-full animate-spin"></div>
        
        {/* Teks Animasi */}
        <div className="text-center">
          <p className="text-slate-600 font-bold text-lg animate-pulse">
            Exploring the Data Forest...
          </p>
          <p className="text-slate-400 text-sm">Please wait a moment</p>
        </div>
      </div>
    </div>
  );
}