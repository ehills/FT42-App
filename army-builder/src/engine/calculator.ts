import type { RosterUnit, Roster } from '../data/types';
import { db } from '../data/db';

export const calculateUnitCost = (unit: RosterUnit): number => {
  const template = db.getUnitTemplate(unit.templateId);
  if (!template) return 0;

  // Base cost based on veterancy
  let baseCost = 0;
  if (template.category === 'Transport') {
    // Un-crewed vehicles have fixed cost regardless of squad's skill
    baseCost = template.costs.trained;
  } else {
    switch (unit.veterancy) {
      case 'Conscript': baseCost = template.costs.conscript; break;
      case 'Trained': baseCost = template.costs.trained; break;
      case 'Experienced': baseCost = template.costs.experienced; break;
      case 'Veteran': baseCost = template.costs.veteran; break;
    }
  }

  // Cost for munitions (flat 10 pts for SF, otherwise not explicitly specified, but let's assume standard cost if needed, currently 0 base)
  const munitionsCost = 0; // Simplified for now

  // Add cost of attached vehicles (recursive)
  // But wait, attached vehicles are separate RosterUnits in the Roster.
  // Actually, calculating the unit cost should probably just be the unit itself.
  
  return baseCost + munitionsCost;
};

export const calculateTotalPoints = (roster: Roster): number => {
  return roster.units.reduce((total, unit) => total + calculateUnitCost(unit), 0);
};
