import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Roster, RosterUnit } from '../data/types';
import { validateRoster } from '../engine/validator';
import { calculateTotalPoints } from '../engine/calculator';
import { v4 as uuidv4 } from 'uuid'; // Need to install uuid

interface RosterState {
  roster: Roster;
  setNation: (nationId: string) => void;
  setDivision: (divisionId: string) => void;
  addUnit: (unitData: Omit<RosterUnit, 'id' | 'rosterId'>) => void;
  removeUnit: (unitId: string) => void;
  updateUnit: (unitId: string, updates: Partial<RosterUnit>) => void;
  importRoster: (roster: Roster) => void;
  clearRoster: () => void;
}

const initialRoster: Roster = {
  id: '',
  name: "New Battle Group",
  nationId: "germany",
  divisionId: "infantry",
  units: [],
  totalPoints: 0,
  versionTag: "7.1.0-beta",
  isValid: true,
  validationErrors: [],
};

export const useRosterStore = create<RosterState>()(
  persist(
    (set, get) => ({
      roster: { ...initialRoster, id: uuidv4() },
      
      setNation: (nationId) => set((state) => {
        const newRoster = { ...state.roster, nationId, units: [] }; // Reset units when nation changes
        return { roster: { ...newRoster, totalPoints: 0, validationErrors: validateRoster(newRoster), isValid: true } };
      }),
      
      setDivision: (divisionId) => set((state) => {
        const newRoster = { ...state.roster, divisionId };
        const errors = validateRoster(newRoster);
        return { roster: { ...newRoster, validationErrors: errors, isValid: errors.length === 0 } };
      }),

      addUnit: (unitData) => set((state) => {
        const newUnit: RosterUnit = { ...unitData, id: uuidv4(), rosterId: state.roster.id };
        const updatedUnits = [...state.roster.units, newUnit];
        const newRoster = { ...state.roster, units: updatedUnits };
        
        newRoster.totalPoints = calculateTotalPoints(newRoster);
        const errors = validateRoster(newRoster);
        newRoster.validationErrors = errors;
        newRoster.isValid = errors.length === 0;
        
        return { roster: newRoster };
      }),

      removeUnit: (unitId) => set((state) => {
        const updatedUnits = state.roster.units.filter(u => u.id !== unitId);
        // Also remove any attachments if the main unit is deleted (not implemented here yet, assuming flat units for now)
        const newRoster = { ...state.roster, units: updatedUnits };
        
        newRoster.totalPoints = calculateTotalPoints(newRoster);
        const errors = validateRoster(newRoster);
        newRoster.validationErrors = errors;
        newRoster.isValid = errors.length === 0;
        
        return { roster: newRoster };
      }),

      updateUnit: (unitId, updates) => set((state) => {
        const updatedUnits = state.roster.units.map(u => u.id === unitId ? { ...u, ...updates } : u);
        const newRoster = { ...state.roster, units: updatedUnits };
        
        newRoster.totalPoints = calculateTotalPoints(newRoster);
        const errors = validateRoster(newRoster);
        newRoster.validationErrors = errors;
        newRoster.isValid = errors.length === 0;
        
        return { roster: newRoster };
      }),
      
      importRoster: (roster) => set({ roster }),
      
      clearRoster: () => set({ roster: { ...initialRoster, id: uuidv4() } }),
    }),
    {
      name: 'ft42-roster-storage',
    }
  )
);
