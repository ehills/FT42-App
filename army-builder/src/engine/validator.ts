import type { Roster } from '../data/types';
import { db } from '../data/db';

export const validateRoster = (roster: Roster): string[] => {
  const errors: string[] = [];
  const division = db.getDivision(roster.divisionId);
  
  if (!division) {
    errors.push("Invalid Division selected.");
    return errors;
  }

  const specialForcesCount = roster.units.filter(u => {
    const t = db.getUnitTemplate(u.templateId);
    return t && t.type === 'SpecialForces';
  }).length;

  if (specialForcesCount > division.maxSfSquads) {
    errors.push(`Division ${division.name} allows a maximum of ${division.maxSfSquads} Special Forces squads.`);
  }

  const vehicles = roster.units.filter(u => {
    const t = db.getUnitTemplate(u.templateId);
    return t && t.type === 'Vehicle';
  });

  if (!division.allowVehicles && vehicles.length > 0) {
    errors.push(`Division ${division.name} does not allow vehicles.`);
  }

  const trackedTanks = vehicles.filter(u => {
    const t = db.getUnitTemplate(u.templateId);
    return t && t.category === 'Tank' && (t.weightClass === 'Medium' || t.weightClass === 'Heavy' || t.weightClass === 'Very Heavy');
  });

  if (!division.allowTrackedTanks && trackedTanks.length > 0) {
    errors.push(`Division ${division.name} does not allow Medium/Heavy tanks.`);
  }

  // Mechanised division specific check
  if (division.mustTakeTransport) {
    const squads = roster.units.filter(u => {
      const t = db.getUnitTemplate(u.templateId);
      return t && t.category === 'Squad';
    });

    for (const squad of squads) {
      if (!squad.attachedVehicles || squad.attachedVehicles.length === 0) {
        errors.push(`Mechanised Division constraint: Squad missing compulsory transport.`);
        break; // Only need one error of this type
      }
    }
  }

  return errors;
};
