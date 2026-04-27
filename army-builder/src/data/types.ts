export type Veterancy = "Conscript" | "Trained" | "Experienced" | "Veteran";

export interface Nation {
  id: string;
  name: string;
  description: string;
  flagAsset?: string;
}

export interface Division {
  id: string;
  name: string;
  maxSfSquads: number;
  allowTrackedTanks: boolean;
  mustTakeTransport: boolean;
  allowInfantry: boolean;
  allowVehicles: boolean;
  description: string;
}

export interface UnitCost {
  conscript: number;
  trained: number;
  experienced: number;
  veteran: number;
}

export interface WeaponProfile {
  id: string;
  name: string;
  range: string;
  fireEffectiveness: number;
  aPen: number;
  heValue: number;
  autoPin: boolean;
}

export interface UnitTemplate {
  id: string;
  name: string;
  type: "Infantry" | "Vehicle" | "Asset" | "SpecialForces";
  category: "Squad" | "AssetTeam" | "Tank" | "Transport" | "FieldGun";
  baseMunitions: number;
  weightClass?: "Light" | "Medium" | "Heavy" | "Very Heavy";
  frontAv?: number;
  sideAv?: number;
  rearAv?: number;
  transportCapacity?: number;
  movementPerAp?: number;
  composition: string;
  crewSize?: number;
  costs: UnitCost;
  weapons?: {
    weaponId: string;
    quantity: number;
    mount?: string;
  }[];
  nationId?: string; // For nation-specific units like specific tanks or field guns
}

export interface Specialism {
  id: string;
  name: string;
  combatModifier: string;
  costAdjustment: number; // Flat or per model? We will assume flat for now or adjust based on specific rules.
  skillBonus: string;
}

// Roster Data
export interface RosterUnit {
  id: string; // Unique instance ID
  rosterId: string;
  templateId: string;
  veterancy: Veterancy;
  isBgc: boolean;
  specialismId?: string;
  attachedVehicles: string[]; // IDs of transport RosterUnits attached to this squad
  attachedAssets: string[]; // IDs of asset RosterUnits attached to this squad
  purchasedMunitions: number;
}

export interface Roster {
  id: string;
  name: string;
  nationId: string;
  divisionId: string;
  units: RosterUnit[];
  totalPoints: number;
  versionTag: string;
  isValid: boolean;
  validationErrors: string[];
}
