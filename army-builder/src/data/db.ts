import type { Nation, Division, UnitTemplate } from './types';
import nationsData from './static/nations.json';
import divisionsData from './static/divisions.json';
import unitsData from './static/units.json';

export const db = {
  getNations: (): Nation[] => nationsData as Nation[],
  getNation: (id: string): Nation | undefined => (nationsData as Nation[]).find(n => n.id === id),
  
  getDivisions: (): Division[] => divisionsData as Division[],
  getDivision: (id: string): Division | undefined => (divisionsData as Division[]).find(d => d.id === id),
  
  getUnitTemplates: (): UnitTemplate[] => unitsData as UnitTemplate[],
  getUnitTemplate: (id: string): UnitTemplate | undefined => (unitsData as UnitTemplate[]).find(u => u.id === id),
  
  getUnitsByCategory: (category: UnitTemplate['category']): UnitTemplate[] => 
    (unitsData as UnitTemplate[]).filter(u => u.category === category),
    
  getUnitsByType: (type: UnitTemplate['type']): UnitTemplate[] => 
    (unitsData as UnitTemplate[]).filter(u => u.type === type),
};
