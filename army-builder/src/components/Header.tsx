import React from 'react';
import { useRosterStore } from '../store/rosterStore';
import { db } from '../data/db';
import { Shield, Map, AlertTriangle } from 'lucide-react';

export const Header: React.FC = () => {
  const { roster, setNation, setDivision } = useRosterStore();
  const nations = db.getNations();
  const divisions = db.getDivisions();

  return (
    <header className="bg-surface border-b border-surfaceHighlight p-4 shadow-md sticky top-0 z-10">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center border border-primary/50 text-primary">
            <Shield size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">{roster.name}</h1>
            <p className="text-xs text-slate-400 font-medium tracking-wider uppercase">FT42 List Builder v{roster.versionTag}</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
          {/* Nation Select */}
          <div className="flex flex-col gap-1 w-full sm:w-48">
            <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Nation</label>
            <select 
              className="bg-background border border-surfaceHighlight rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
              value={roster.nationId}
              onChange={(e) => setNation(e.target.value)}
            >
              <option value="" disabled>Select Nation...</option>
              {nations.map(n => (
                <option key={n.id} value={n.id}>{n.name}</option>
              ))}
            </select>
          </div>

          {/* Division Select */}
          <div className="flex flex-col gap-1 w-full sm:w-48">
            <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Division</label>
            <select 
              className="bg-background border border-surfaceHighlight rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
              value={roster.divisionId}
              onChange={(e) => setDivision(e.target.value)}
            >
              <option value="" disabled>Select Division...</option>
              {divisions.map(d => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>
          
          {/* Points Display */}
          <div className="flex flex-col items-end justify-center min-w-[100px] ml-auto sm:ml-0 bg-background/50 rounded-lg p-2 border border-surfaceHighlight/50">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Total Points</span>
            <span className="text-2xl font-black text-primary drop-shadow-md">{roster.totalPoints}</span>
          </div>
        </div>

      </div>
      
      {/* Validation Warnings */}
      {!roster.isValid && (
        <div className="max-w-7xl mx-auto mt-4 p-3 bg-red-900/30 border border-red-500/50 rounded-md flex flex-col gap-1">
          <div className="flex items-center gap-2 text-red-400 font-bold text-sm uppercase tracking-wide">
            <AlertTriangle size={16} /> Roster Validation Errors
          </div>
          <ul className="list-disc list-inside text-sm text-red-200/80">
            {roster.validationErrors.map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
};
