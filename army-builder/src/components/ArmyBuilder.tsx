import React, { useState } from 'react';
import { useRosterStore } from '../store/rosterStore';
import { db } from '../data/db';
import type { UnitTemplate, Veterancy } from '../data/types';
import { calculateUnitCost } from '../engine/calculator';
import { Plus, Trash2, Crosshair, Shield } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export const ArmyBuilder: React.FC = () => {
  const { roster, addUnit, removeUnit, updateUnit } = useRosterStore();
  
  const [selectedCategory, setSelectedCategory] = useState<UnitTemplate['category']>('Squad');
  
  const division = db.getDivision(roster.divisionId);
  
  // Filter units based on division constraints
  const availableUnits = db.getUnitsByCategory(selectedCategory).filter(u => {
    if (!division) return false;
    
    // Nation filter (only show generic units or units specific to this nation)
    if (u.nationId && u.nationId !== roster.nationId) return false;

    if (u.type === 'Vehicle' && !division.allowVehicles) return false;
    if (u.type === 'Infantry' && !division.allowInfantry) return false;
    
    if (u.category === 'Tank' && (u.weightClass === 'Medium' || u.weightClass === 'Heavy' || u.weightClass === 'Very Heavy') && !division.allowTrackedTanks) return false;

    return true;
  });

  const handleAddUnit = (templateId: string) => {
    addUnit({
      templateId,
      veterancy: 'Trained', // Default
      isBgc: false,
      attachedVehicles: [],
      attachedAssets: [],
      purchasedMunitions: 0,
    });
  };

  return (
    <div className="max-w-7xl mx-auto p-4 flex flex-col lg:flex-row gap-6 h-full">
      
      {/* Left Column: Selected Units */}
      <div className="flex-1 flex flex-col gap-4">
        <h2 className="text-lg font-bold text-slate-300 uppercase tracking-widest border-b border-surfaceHighlight pb-2">Active Roster</h2>
        
        {roster.units.length === 0 ? (
          <div className="flex items-center justify-center h-48 border-2 border-dashed border-surfaceHighlight rounded-xl text-slate-500 bg-surface/50">
            Select units from the panel to add them to your roster.
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {roster.units.map((unit) => {
              const template = db.getUnitTemplate(unit.templateId);
              if (!template) return null;
              
              const cost = calculateUnitCost(unit);
              
              return (
                <div key={unit.id} className="bg-surface border border-surfaceHighlight rounded-xl p-4 shadow-sm hover:border-primary/30 transition-colors group">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-bold text-lg text-slate-100 flex items-center gap-2">
                        {template.name}
                        {unit.isBgc && <span className="bg-amber-500/20 text-amber-400 text-[10px] px-2 py-0.5 rounded-full uppercase font-bold tracking-wider">BGC</span>}
                      </h3>
                      <p className="text-xs text-slate-400">{template.composition}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-xl font-black text-primary">{cost} <span className="text-[10px] text-primary/70 uppercase">pts</span></span>
                      <button 
                        onClick={() => removeUnit(unit.id)}
                        className="text-slate-500 hover:text-red-400 hover:bg-red-400/10 p-2 rounded-lg transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                  
                  {template.category !== 'Transport' && (
                    <div className="flex gap-2 items-center mt-3 pt-3 border-t border-surfaceHighlight/50">
                      <label className="text-xs text-slate-400 uppercase tracking-wide font-semibold">Veterancy:</label>
                      <select 
                        value={unit.veterancy}
                        onChange={(e) => updateUnit(unit.id, { veterancy: e.target.value as Veterancy })}
                        className="bg-background border border-surfaceHighlight rounded-md px-2 py-1 text-sm text-slate-200"
                      >
                        <option value="Conscript">Conscript</option>
                        <option value="Trained">Trained</option>
                        <option value="Experienced">Experienced</option>
                        <option value="Veteran">Veteran</option>
                      </select>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Right Column: Unit Selection */}
      <div className="w-full lg:w-96 flex flex-col gap-4">
        <h2 className="text-lg font-bold text-slate-300 uppercase tracking-widest border-b border-surfaceHighlight pb-2">Unit Directory</h2>
        
        <div className="flex overflow-x-auto pb-2 gap-2 hide-scrollbar">
          {(['Squad', 'AssetTeam', 'Tank', 'Transport'] as UnitTemplate['category'][]).map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={twMerge(
                "px-4 py-2 rounded-lg text-sm font-bold uppercase tracking-wider transition-all whitespace-nowrap",
                selectedCategory === cat 
                  ? "bg-primary text-background shadow-md shadow-primary/20" 
                  : "bg-surface text-slate-400 hover:bg-surfaceHighlight hover:text-slate-200"
              )}
            >
              {cat.replace('Team', ' Team')}
            </button>
          ))}
        </div>

        <div className="bg-surface/50 border border-surfaceHighlight rounded-xl p-3 flex flex-col gap-2 max-h-[calc(100vh-200px)] overflow-y-auto custom-scrollbar">
          {availableUnits.map(template => (
            <div key={template.id} className="bg-surface border border-surfaceHighlight rounded-lg p-3 flex justify-between items-center group hover:border-primary/50 transition-colors">
              <div>
                <h4 className="font-bold text-slate-200">{template.name}</h4>
                <div className="flex gap-2 text-xs text-slate-500 mt-1">
                  {template.costs && <span>Base: <span className="font-mono text-slate-300">{template.costs.trained}</span> pts</span>}
                </div>
              </div>
              <button 
                onClick={() => handleAddUnit(template.id)}
                className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center hover:bg-primary hover:text-background transition-all"
              >
                <Plus size={18} />
              </button>
            </div>
          ))}
          {availableUnits.length === 0 && (
            <div className="text-center p-6 text-slate-500 text-sm">
              No units available for this category based on Division constraints.
            </div>
          )}
        </div>
      </div>
      
    </div>
  );
};
