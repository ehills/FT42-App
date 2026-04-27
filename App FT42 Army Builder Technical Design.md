# **Comprehensive Technical Specification and Relational Database Schema for the Fire Team 1942 Army Builder**

The design of a sophisticated digital ecosystem for Fire Team 1942 (FT42) requires a robust alignment between the intricate tabletop mechanics of version 7.1.0 and modern software engineering principles. The primary objective is to transform the manual, spreadsheet-heavy process of army construction into a fluid, web-based experience that maintains strict adherence to the core rules and battle group supplements.1 This transition involves more than just a digitisation of point values; it necessitates the creation of a validation engine capable of enforcing complex hierarchical constraints, a state management system that handles real-time roster modifications, and a data model that accommodates the nuanced scaling of units based on veterancy and national equipment profiles.1 

## **Relational Database Architecture and Normalisation Strategies**

The foundation of the FT42 army builder is a relational database designed to handle high-frequency read operations and maintain the integrity of complex unit relationships. Given the requirement for high performance and the potential for multi-tenant support where thousands of users may store concurrent rosters, PostgreSQL is identified as the optimal engine.6 The schema must be divided into three primary functional areas: core game data, user-specific data, and validation metadata. Core game data remains largely static, representing the authoritative version of the ruleset, while user data captures the transient and saved states of army lists.8

The nations table serves as the top-level anchor, categorising unit availability by historical faction, including Germany, the United States, Great Britain, Russia, Japan, and Finland.1 Each nation possesses unique weapon profiles, specifically in the field gun category, which requires the database to link specific weapon identifiers to national keys.1 Beneath the nation level, the divisions table defines the four primary organizational archetypes: Infantry, Mechanised, Armour, and Airbourne.1 The division chosen by the user dictates the fundamental constraints of the roster, such as the maximum number of Special Forces squads allowed and the types of vehicles that can be fielded.1

For unit management, a unit\_templates table stores the base profiles for every squad and vehicle type. This table does not store point values directly in a single column but rather references a unit\_costs table that provides a four-tiered pricing structure based on veterancy levels: Conscript, Trained, Experienced, and Veteran.1 This normalisation ensures that updates to the points formula, as seen in the beta iterations of version 7.1.0, can be applied globally without redundant data entry.1

### **Core Relational Schema Entities**

The following structure represents the primary tables required for a fully functional FT42 backend. This schema supports the "Strategy" pattern for validation, where different rules can be injected based on the division type selected.4

| Table Name | Primary Purpose | Key Fields |
| :---- | :---- | :---- |
| Nations | Faction identification | id, name, flag\_asset, description |
| Divisions | FOC constraint definitions | id, name, max\_sf\_squads, allow\_tracked\_tanks, must\_take\_transport |
| UnitTemplates | Base unit blueprints | id, name, type (Infantry/Vehicle/Asset), weight\_class, base\_munitions |
| UnitCosts | Point scaling by veterancy | template\_id, veterancy\_level, point\_cost |
| Weapons | Profile for all arms | id, name, range, fire\_effectiveness, a\_pen, he\_value, auto\_pin (bool) |
| Specialisms | Special Forces upgrades | id, name, combat\_modifier, cost\_adjustment, skill\_bonus |
| Rosters | User-generated army lists | id, user\_id, nation\_id, division\_id, total\_points, version\_tag |
| RosterUnits | Specific unit instances | id, roster\_id, template\_id, veterancy, is\_bgc, specialism\_id |

The interaction between RosterUnits and Weapons is particularly critical for tanks and asset teams. Since a Tiger tank possesses both a main gun and secondary machine guns, the system must utilize a unit\_weapons join table that stores the quantity and mounting position of each weapon system.1 

## **Infantry Systems and Hierarchical Squad Logic**

Infantry in Fire Team 1942 are governed by a hierarchical structure where models are organized into fire teams, which are themselves part of a larger squad.1 The digital specification must account for the fact that a squad can be split or joined dynamically during gameplay, but for list-building purposes, they are treated as a single administrative unit with a fixed munitions count.1 Standard squads, such as the Rifle Squad or Assault Squad, have a pre-defined makeup of models (e.g., Squad Leader, LMG, SMG, and Rifles) that cannot be altered, though they can be augmented with additional asset teams.1

### **Standard Squad Profiles and Point Values**

The points for standard squads are calculated based on their veterancy. The application must ensure that when a squad's veterancy is toggled, all associated models and attached assets scale accordingly.1

| Squad Type | Composition | Conscript | Trained | Experienced | Veteran |
| :---- | :---- | :---- | :---- | :---- | :---- |
| Rifle Squad | SL, LMG, 2x SMG, 4x Rifle | 212 | 250 | 296 | 337 |
| Assault Squad | SL, 4x SMG | 175 | 205 | 240 | 275 |
| Gun Squad | SL, 2x LMG, 3x Rifle | 209 | 243 | 284 | 319 |
| Recon Squad | SL, LMG, Rifle | 154 | 171 | 191 | 209 |

In addition to these basic squads, the builder must support "Asset Squads," which are specialised formations centered around heavy weapons like mortars or flame throwers.1 These squads have a lower base munitions count (4 instead of 6\) but provide significant fire support capabilities.1 The database logic must prevent these squads from taking an additional "Asset Team" of a different type, enforcing the rule that asset squads may only double down on their original type.1

### **Asset Team and Munitions Management**

Asset teams are the building blocks of support in FT42. They can either exist as independent squads or be attached to a standard squad.1 Each team consists of a specific number of crew members, usually two, which is a vital stat for the combat logic.

| Asset Team | Crew Size | Conscript | Trained | Experienced | Veteran |
| :---- | :---- | :---- | :---- | :---- | :---- |
| MMG Team | 2 | 41 | 55 | 69 | 81 |
| HMG Team | 2 | 47 | 62 | 78 | 92 |
| Sniper | 1 | 48 | 51 | 55 | 60 |
| MANPAT Team | 2 | 52 | 58 | 66 | 72 |
| Mortar Team | 2 | 73 | 88 | 103 | 118 |
| Flame Thrower | 2 | 55 | 65 | 75 | 85 |

The munitions system is modeled as a pool of resources assigned to a squad. During list building, the application must track the "Munitions Count" (MU) and allow users to see how many MU they have available for grenades, satchel charges, and anti-tank weapons (ATW).1 Standard squads receive 6 MU, while asset squads receive 4\.1 The cost for these munitions must be integrated into the squad's total point value, especially for Special Forces where munitions are purchased at a flat rate of 10 points per squad, regardless of the quantity.1

## **Vehicle Systems and Tank Combat Specifications**

Vehicles in Fire Team 1942 are categorized as either crewed (tanks and armored cars) or un-crewed (transports like jeeps and trucks).1 This distinction is critical for the database and the application's UI, as crewed vehicles function as independent units with their own veterancy, while un-crewed vehicles are operated by infantry squads and draw upon the squad's veterancy for shooting actions.1

### **Crewed Vehicle Attribute Matrix**

Tanks are modeled with three armor facings: Front, Side, and Rear. The "Armour Value" (AV) is compared against an incoming weapon's "Armour Penetration" (APen) to determine damage.1 The application must store these values for every tank listed in the v7.1.0 supplement to provide players with a digital data card.1

| Tank Name | Nation | Front AV | Side AV | Rear AV | Main Gun Range | Trained Cost | Veteran Cost |
| :---- | :---- | :---- | :---- | :---- | :---- | :---- | :---- |
| Tiger | G | 10 | 8 | 5 | 42" | 870 | 1196 |
| Panther | G | 8 | 5 | 4 | 44" | 620 | 1015 |
| King Tiger | G | 10 | 9 | 6 | 44" | 970 | 1365 |
| M4A2 Sherman | US | 6 | 4 | 3 | 36" | 375 | 535 |
| M26 Pershing | US | 10 | 7 | 5 | 44" | 850 | 1245 |
| T34-85 | RUS | 4 | 4 | 2 | 38" | 305 | 514 |
| IS-2 | RUS | 10 | 9 | 6 | 44" | 970 | 1365 |
| Churchill | GB | 9 | 7 | 5 | 36" | 690 | 850 |
| Matilda III | GB | 7 | 5 | 4 | 32" | 430 | 512 |
| Chi-ha | J | 3 | 3 | 2 | 32" | 210 | 292 |

The "Weight Class" attribute (Light, Medium, Heavy, Very Heavy) is used by the system to determine terrain navigation penalties and crushing capabilities.1 For example, the King Tiger is "Very Heavy" and can ignore some obstacles that would stop a "Light" Chi-ha, but it moves significantly slower (4 inches per AP vs. 7 inches per AP).1

### **Un-crewed and Transport Vehicles**

Un-crewed vehicles are simplified entities that lack dedicated crews. They provide two APs to the squad currently operating them, but these APs can only be used for movement.1 In the army builder, these must be treated as "attachments" to squads rather than independent entities, except in the Armour division where they are not permitted.1

| Vehicle Name | Nation | Front AV | Movement (per AP) | Transport Capacity | Point Cost |
| :---- | :---- | :---- | :---- | :---- | :---- |
| Jeep | All | 0 | 8" | 5 Models | 16 |
| Truck | All | 0 | 7" | 20 Models | 34 |
| Armoured Car | All | 2 | 7" | 5 Models | 95 |
| Half Track | All | 2 | 7" | 10 Models | 89 |
| Bren Carrier | GB | 2 | 7" | 5 Models | 70 |

The damage model for un-armoured vehicles (AV 0\) differs from tanks. Instead of comparing APen to AV, the shooter rolls to hit as normal, and effective hits roll on a specific "Un-armoured Damage Table" where results of 4-6 disable or explode the vehicle.1 The LLM assistant must implement this as a distinct conditional branch in the damage resolution function.

## **Division-Specific Force Organization and Logic**

The defining characteristic of an FT42 army is its division. The army builder must act as a strict gatekeeper, ensuring that the user’s selections align with the Division Force Organisation (DFO) rules established in the Battle Groups supplement.1 This is implemented via a validation layer that checks the roster against a set of division-specific constraints after every user interaction.4

### **Infantry and Mechanised Divisions**

The Infantry division is the most flexible regarding foot soldiers but lacks tracked heavy armor. It allows for up to two Special Forces squads and unlimited standard and asset squads.1 In contrast, the Mechanised division is built around speed and transport. The key technical challenge for the Mechanised division is the "Compulsory Vehicle" rule: every squad must be assigned at least one vehicle, with a maximum of two per squad.1

The logic for a Mechanised roster check would resemble the following prose: the algorithm iterates through every squad in the roster\_units array; for each squad, it checks the attached\_vehicles list; if the count is zero, it marks the squad and the roster as invalid.1 Furthermore, the Mechanised division only permits "Light" tanks, requiring the validator to check the weight\_class attribute of any crewed\_tank entry.1

### **Armour and Airbourne Divisions**

The Armour division is a radical departure from standard infantry play. It prohibits all standard infantry and asset squads, focusing entirely on tanks.1 From a data perspective, the "Armour" flag in the divisions table should disable the "Add Infantry" UI components. The Armour division also unlocks the "Convoy" deployment option, which requires its own metadata field in the roster object to store the deployment state.1

The Airbourne (or Paratrooper) division allows for the highest number of Special Forces squads (three) but completely prohibits vehicles.1 A critical special rule for Airbourne is the "Para Drop" deployment, which involves a scatter mechanic.1 The army builder must include a "Scatter Calculator" that uses ![][image1] and allows players to simulate landing points while enforcing the "no closer than 10 inches to enemy" rule.1 Paratrooper scouts also receive a unique "5-inch free move" after deployment, which should be noted as a passive ability on their digital data cards.1

## **Special Forces Construction and Specialisms**

Special Forces (SF) squads represent the elite elements of an army and are constructed using a "point-buy" system rather than fixed squad prices.1 This requires a specialized "Unit Builder" interface within the application. The user starts with a compulsory Squad Leader and adds individual models until the squad is complete.1 All models in an SF squad must share the same veterancy level, which can be different from the rest of the division's veterancy.1

### **Specialism Effects and Logic**

Each SF squad may choose one "Specialism" that grants passive bonuses or active abilities. These specialisms represent the tactical focus of the unit and must be accounted for in the hit/save and movement calculations.1

| Specialism | Mechanical Effect | Code Implementation Detail |
| :---- | :---- | :---- |
| CQB | \+1 Die in HTH; SMG crits \< 5" | Override HTH dice count; modify SMG hit threshold |
| Gunners | MMG & HMG get \+1 FE | Increment fire\_effectiveness attribute for squad MGs |
| Anti-Tank | \+1 APen vs Vehicles | Increment a\_pen attribute for all squad weapons |
| Scouts | Forward deploy; 1AP flag raise | Flag forward\_deploy \= true; Add "Raise Flag" action |
|  |  |  |
|  |  |  |

The "Sappers" specialism also provides a "2 for 1 munitions" bonus. In the database, this is handled by a function that returns floor(total\_mu / 2\) when calculating the cost of purchased grenades or satchel charges for that specific squad.1

## **Field Guns and National Weapon Profiles**

Field guns in FT42 are unique because their stats and names are tied specifically to the nation of origin.1 While a German 20mm and a Japanese 20mm may have similar ballistic stats, they are separate entities in the database with different historical names and point costs.1 Field guns are further subdivided into "Light" and "Heavy" weight classes, which affects their movement speed and the amount of cover they provide to their crew.1

### **National Field Gun Data**

The following table provides the exhaustive data for field gun assets at the "Trained" veterancy level. Point costs for "Squad" versions include the cost of the crew (Squad Leader and 3-4 Riflemen) and a Jeep.1

| Nation | Gun Type | Weight | APen | Range | Asset Cost | Squad Cost |
| :---- | :---- | :---- | :---- | :---- | :---- | :---- |
| G | 88mm pak 43 | Heavy | 11 | 44" | 144 | 261 |
| G | 20mm flak 30/38 | Light | 3 | 28" | 48 | 152 |
| US | 76mm M5/M7 | Heavy | 9 | 40" | 102 | 219 |
| GB | QF 17 pounder | Heavy | 11 | 44" | 144 | 261 |
| RUS | 100mm BS-3 | Heavy | 11 | 44" | 144 | 261 |
| RUS | 76.2mm Zis-3 | Heavy | 8 | 38" | 84 | 201 |
| J | 75mm type 88 | Heavy | 8 | 38" | 84 | 201 |

For field gun squads, the "Manning" rule must be surfaced in the UI. A heavy field gun requires a minimum of 2 men to fire (1 shot max at 2 AP) and an optimal 4 men to fire (2 shots max at 1 AP per shot).1 The digital roster must track the current surviving crew members to update these fire rates dynamically during a game.

## **Tactical Support and Victory Point Calculation**

Victory Points (VP) serve a dual purpose in Fire Team 1942: they determine the winner of the match and act as a currency for "Tactical Support" called in by the Battle Group Commander (BGC).1 The army builder must therefore include a "Strategic Assets" section where users can pre-view the costs of airstrikes, artillery, and reinforcements.1

### **Tactical Support VP Costs**

Tactical support is accessed exclusively through the BGC, who uses their radio network to communicate with off-map assets.1 The system must account for the prerequisite that a "Spotter" with a radio is often needed to direct these strikes.1

| Support Type | VP Cost | Prerequisites | Effect |
| :---- | :---- | :---- | :---- |
| Strafing Run | 15 VP | Spotter \+ Radio | Critical hits under template; AP 2 vs Vehicles |
| Artillery Mission | 10 VP / shell | Spotter \+ Radio | 5" Blast; AP 6 (Direct AP 10\) vs Vehicles |
| Paratroopers | Unit Cost \+ 10 VP | No enemy AA guns | Drop reinforcement squad via scatter |
| Infantry/Armour | Unit Cost / 25 | Home Table Edge | Bring new unit from deployment edge |

The artillery mechanic is particularly complex. A player "purchases" artillery during the build phase but resolves it during the game by calling out a grid square.1 The accuracy of the strike is modified by veterancy: a "pinpoint hit" occurs on a D6 roll of 6, while lower rolls result in varying degrees of scatter (D3 or D6 inches).1

## **The Game Engine: Veterancy, Probability, and Combat Resolution**

The most vital part of the technical specification for an LLM assistant is the mathematical representation of the combat system. FT42 uses a variable threshold system where veterancy level directly shifts the success window on a D6 roll.1 This logic must be hardcoded into the application's "Combat Simulator" or "Reference Panel."

### **Veterancy Skill and Combat Probabilities**

The success of a "Skill Check" or "Rally Action" (to remove pinning) is determined by the unit's veterancy.1 In the database, these are stored as integer thresholds.

| Veterancy | Skill/Rally Success | Shooting: Critical | Shooting: Effective |
| :---- | :---- | :---- | :---- |
| Conscript | 5+ | 6 | 5 |
| Trained | 4+ | 6 | 5 |
| Experienced | 3+ | 6, 5 | 4 |
| Veteran | 2+ | 6, 5 | 4, 3 |

Critical hits result in an "instant kill" for infantry models and provide a ![][image2] modifier to vehicle damage.1 Effective hits cause the target to be "pinned." The logic for pinning is cumulative: one token results in ![][image3] model for hand-to-hand (HTH) combat, while three tokens force a "Crazy Flee".1.

## **Frontend Application Architecture and State Management**

The frontend of the FT42 army builder must be highly interactive, reflecting point changes and validation errors as users add or remove units.11 A modular "Component-Based" architecture using React is recommended, with a dedicated state management library like Zustand to handle the roster state.13

### **State Management with Zustand**

Zustand provides a "store" that houses the current roster. Because roster data can be deeply nested (Squad \> Fire Team \> Model \> Upgrade), the store must use "shallow" updates to prevent unnecessary re-renders of the entire UI.15

JavaScript

const useRosterStore \= create((set) \=\> ({  
  roster: {  
    name: "New Battle Group",  
    nationId: "US",  
    divisionId: "Mechanised",  
    units:,  
    totalPoints: 0,  
    isValid: true,  
  },  
  addUnit: (unitTemplate) \=\> set((state) \=\> {  
    // Logic to add unit and re-calculate points  
    const updatedUnits \=;  
    return { roster: {...state.roster, units: updatedUnits } };  
  }),  
  validateRoster: () \=\> set((state) \=\> {  
    // Logic to check DFO constraints  
    const errors \= runValidationRules(state.roster);  
    return { roster: {...state.roster, isValid: errors.length \=== 0 } };  
  }),  
}));

The application should also implement "Persistence" middleware to save the current list to the browser's localStorage, ensuring that players do not lose their work if the page is refreshed.15 For cross-device support, an "Export/Import" feature using JSON strings is specified, allowing users to share lists or move them from a desktop builder to a mobile device for use during a game.18

## **Implementation Details for the LLM Coding Assistant**

To successfully implement the core functionality of the FT42 army builder, the coding assistant must prioritize three key subsystems: the point calculator, the FOC validator, and the data card generator.

### **The Point Calculator Algorithm**

The calculator must be recursive. For any given squad, the total cost ![][image4] is the sum of the base squad cost ![][image5], any attached asset teams ![][image6], attached vehicles ![][image7], and upgrades ![][image8].1

![][image9]  
Note that ![][image10] (veterancy) only scales the squad and asset costs; un-crewed vehicles have fixed point costs regardless of the squad's skill.1

### **The FOC Validator Algorithm**

The validator should be a suite of boolean functions that check specific division rules. For the "Airbourne" division, the validator must verify:

1. units.filter(u \=\> u.type \=== 'Vehicle').length \=== 0\.1  
2. units.filter(u \=\> u.type \=== 'SpecialForces').length \<= 3\.1  
3. roster.hasBGC \=== true.1

For the "Mechanised" division, a more complex check is required:

1. units.every(u \=\> u.category \=== 'Squad'? u.attachedVehicles.length \>= 1 : true).1

### **The Digital Data Card Generator**

The final output of the builder is a set of "Data Cards." These must be rendered using a template that pulls stats from the database and applies veterancy modifiers. For example, a "Veteran Sniper" card should display "Hit: 3+ (Effective), 5+ (Critical)" and "Skill: 2+".1 The cards should also include the "Auto Pinning" flag for all weapons greater than small arms, as this is a core mechanic that players must remember during the shooting phase.1

## **Summary of Technical Specifications**

The Fire Team 1942 digital army builder is more than a list-making tool; it is a comprehensive implementation of a complex wargaming system. By following this technical specification, an LLM coding assistant can build a platform that respects the historical and mechanical nuances of version 7.1.0.1 From the relational database that stores thousands of unit variations to the reactive frontend that enforces division-level constraints, every element of the architecture is designed to support the "easy fast gameplay" and "good strategy" that defines the FT42 experience.1 As the beta supplement evolves, the modular design of the schema allows for the seamless integration of new nations, such as the potential Finnish expansion, and new tactical support options, ensuring the application remains the authoritative companion for the Fire Team 1942 community.1

#### **Works cited**

1. Fire-Team-1942-core-rules-v7.1.0-draft.docx  
2. \[TMP\] Building a Simple Data Set for Army Builder 3 \- The Miniatures Page, accessed on April 27, 2026, [http://theminiaturespage.com/workbench/201829/](http://theminiaturespage.com/workbench/201829/)  
3. Optimizing React State Management for Complex Apps \- NamasteDev Blogs, accessed on April 27, 2026, [https://namastedev.com/blog/optimizing-react-state-management-for-complex-apps/](https://namastedev.com/blog/optimizing-react-state-management-for-complex-apps/)  
4. How to design a Rule Engine Validation System to be asynchronous and highly performant\!, accessed on April 27, 2026, [https://softwareengineering.stackexchange.com/questions/342615/how-to-design-a-rule-engine-validation-system-to-be-asynchronous-and-highly-perf](https://softwareengineering.stackexchange.com/questions/342615/how-to-design-a-rule-engine-validation-system-to-be-asynchronous-and-highly-perf)  
5. user1342/WargamesAI: Professional Wargaming LLM Toolbox \- GitHub, accessed on April 27, 2026, [https://github.com/user1342/WargamesAI](https://github.com/user1342/WargamesAI)  
6. Schema design checklist | Postgres.FM 177 | \#PostgreSQL \#Postgres podcast \- YouTube, accessed on April 27, 2026, [https://www.youtube.com/watch?v=Z3AboE-kFZU](https://www.youtube.com/watch?v=Z3AboE-kFZU)  
7. Introduction to PostgreSQL Schemas: A Practical Guide | by Miftahul Huda \- Medium, accessed on April 27, 2026, [https://iniakunhuda.medium.com/introduction-to-postgresql-schemas-a-practical-guide-8089b351b953](https://iniakunhuda.medium.com/introduction-to-postgresql-schemas-a-practical-guide-8089b351b953)  
8. Designing database schema for multiplayer game inventory, accessed on April 27, 2026, [https://gamedev.stackexchange.com/questions/195533/designing-database-schema-for-multiplayer-game-inventory](https://gamedev.stackexchange.com/questions/195533/designing-database-schema-for-multiplayer-game-inventory)  
9. State Management: Overview \- React Common Tools and Practices, accessed on April 27, 2026, [https://react-community-tools-practices-cheatsheet.netlify.app/state-management/overview](https://react-community-tools-practices-cheatsheet.netlify.app/state-management/overview)  
10. Input Validation Using Design Patterns | by Henry Chan | Living Life by Learning | Medium, accessed on April 27, 2026, [https://medium.com/henrydchan/input-validation-using-design-patterns-9d7b96f87702](https://medium.com/henrydchan/input-validation-using-design-patterns-9d7b96f87702)  
11. LeoArr/ArgatoriaArmyBuilder: Argatoria Army Builder is a light weight, fan-made army builder for the awesome miniature wargame Argatoria. \- GitHub, accessed on April 27, 2026, [https://github.com/LeoArr/ArgatoriaArmyBuilder](https://github.com/LeoArr/ArgatoriaArmyBuilder)  
12. A Visual Drag-and-Drop Army Builder (Starting with Astra Militarum) \- Reddit, accessed on April 27, 2026, [https://www.reddit.com/r/TheAstraMilitarum/comments/1l4lsec/a\_visual\_draganddrop\_army\_builder\_starting\_with/](https://www.reddit.com/r/TheAstraMilitarum/comments/1l4lsec/a_visual_draganddrop_army_builder_starting_with/)  
13. Harness State Management Using Zustand | by Abhishek KM \- Better Programming, accessed on April 27, 2026, [https://betterprogramming.pub/harness-state-management-using-zustand-5f2ee597d1c1](https://betterprogramming.pub/harness-state-management-using-zustand-5f2ee597d1c1)  
14. ReactJS State Management in 2025: Best Options for Scaling Apps \- Makers' Den, accessed on April 27, 2026, [https://makersden.io/blog/reactjs-state-management-in-2025-best-options-for-scaling-apps](https://makersden.io/blog/reactjs-state-management-in-2025-best-options-for-scaling-apps)  
15. Mastering Zustand — The Modern React State Manager (v4 & v5 Guide) \- DEV Community, accessed on April 27, 2026, [https://dev.to/vishwark/mastering-zustand-the-modern-react-state-manager-v4-v5-guide-8mm](https://dev.to/vishwark/mastering-zustand-the-modern-react-state-manager-v4-v5-guide-8mm)  
16. Zustand. React state management set up in a few minutes | TSH.io, accessed on April 27, 2026, [https://tsh.io/blog/zustand-react](https://tsh.io/blog/zustand-react)  
17. Zustand: simple, modern state management for React | by Uma Victor | StackAnatomy, accessed on April 27, 2026, [https://medium.com/stackanatomy/zustand-simple-modern-state-management-for-react-242bc5ab13db](https://medium.com/stackanatomy/zustand-simple-modern-state-management-for-react-242bc5ab13db)  
18. MESBG List Builder \- Recent updates. : r/MiddleEarthMiniatures \- Reddit, accessed on April 27, 2026, [https://www.reddit.com/r/MiddleEarthMiniatures/comments/1iwy0i0/mesbg\_list\_builder\_recent\_updates/](https://www.reddit.com/r/MiddleEarthMiniatures/comments/1iwy0i0/mesbg_list_builder_recent_updates/)  
19. MESBG Army List Builder \- new web app tool : r/MiddleEarthMiniatures \- Reddit, accessed on April 27, 2026, [https://www.reddit.com/r/MiddleEarthMiniatures/comments/16s0mvt/mesbg\_army\_list\_builder\_new\_web\_app\_tool/](https://www.reddit.com/r/MiddleEarthMiniatures/comments/16s0mvt/mesbg_army_list_builder_new_web_app_tool/)  
20. Sharing army rosters \- Matt40k, accessed on April 27, 2026, [https://matt40k.uk/2023/08/sharing-army-rosters/](https://matt40k.uk/2023/08/sharing-army-rosters/)

[image1]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACQAAAAZCAYAAABZ5IzrAAACCklEQVR4Xu2VvytGURjHH0mRX4n8GCQGpcSARf4BicGPUjYGBpsiG8mgWAwGZTAog9UmvWWglIkM2MggKcWi8P3ec859n/e8997eMijeT33rfX7c8z73Oc85VyTPP6EaaohQoU76KQXQMrQNjUGlmeEMPqCvBJ1CA2F2NhXQFLQFjXqxABZxrOw9MQuPKJ9PuZicEz8AeqEXaEXMizqKoHVoyf6uhPahaZUT8AZNKrsRuoHuoWbl17SJKWjTD1hmxRTVrnwzYp5hMWTQ2hthhsW1ulj5JqxvQfk0q9CzmMKi4EzxeXbbQftK2UT/Z8gD9O75kgrifB1BKagsMxTiCkpZm3m0D5WdM3XQNXQJ1Xox0i9m8WE/oHA5rkN91r6AOqxvx/r0nEXCrjCRi0TB7WI8bruIy3EddvPyGWakX3xI+bJoEjPkScf2UczicXCQOdBnYk4ScQUduCTLLvQKdXr+AD7M2ejxAx5cOKkgnjDGx5Wvy/pYgIY2/dziLHgf3Smbgxc1fFyAJywObgNzSpSvxfriCmIHQzhU81C9doJz8RIl+f7hp2MReoK6vRjhc9wBB/+XQ8+roEb5gxuZc8MOaXFv2WoNB5ALR50w97Zxw8654mXrqBLz0nPKF+BmwldK0lvm/ixOvCL40U2CN/QadCvmyPPE8dPx67Aj3IFWyeEOypMnz5/mGyUXhY+9+NHVAAAAAElFTkSuQmCC>

[image2]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABkAAAAXCAYAAAD+4+QTAAAAeklEQVR4XmNgGAXDHbACsSa6ICHAhy6ABawA4i9A/AeI/wOxL6o0YVCOLoAFOABxABCbAfFXBhpZAgPGDKOWoAvgAYPDkmlAPAsLPoNFDIRbINpQAEFLcAGq+gQXGFmWLGSAFCfo+AAQ8yCU4QbEWEIx4EAXGAXDAwAA9rYmvaj+YCYAAAAASUVORK5CYII=>

[image3]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABkAAAAXCAYAAAD+4+QTAAAAYklEQVR4XmNgGAXDHbACsSa6IDXACiD+AsR/gPg/EPuiSlMHOABxABCbAfFXBhpZAgPGDKOWkAAGhyXOQDyLSDwNiPUg2lAAQUuoAUYtIQosZIAUJ+j4ABDzIJSNglFACwAAMn4gq6bu74UAAAAASUVORK5CYII=>

[image4]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACsAAAAZCAYAAACo79dmAAACRklEQVR4Xu2WO2gVQRSGj6igKPhI8AFKgkkjQizUQkgZBQstrASFgIVaJFVIsLESsbAQhFiEgIgEGyE2NiqaTkELiwRBEmwkAcFSIZFo/i9nhjt37iNXolkD94OPuzuzu/fsmTMza9akyYpckvflU3kjab8qjyfnhdIl38jfclKOyAnZJzfKWXkoXlwUB+S7YHt51zJkmhe4lXcUwSfzYHbkHQFe5os8l3esJRvkTfNAyV4ttpuXA7+FcUx+l2+tdlYhBlsoDC1ZLXzSNAKB4ra8438kBrsSu+XmvPEfcMc8HtbzChoN9oOVl8pl+SI5r8ce+SpvrMMPeSJvhEaDfSw3JefPgo3QIxfyxjpMyda8ESbMg23J2iOsEGSQJQ5YFfbLn/KCVZbGXnnafA6w45FV7n8tdybXwRl5MGs7bDVKAE7JRTlkpYBSHplvuZHecD4vx2RHaN8nn8hxOSg/mwdyV/6S7+UV8//gRYbNX/ahfB7a4KLsDsdV4QHT5hn+av7xwrB9DH057Gbptkt58M3QmbQRBCMAc1Ze7ySHQOGolTK5y3y7T8utKgwZQ0DW+Npqt+qBAjWIEe4jq/FPtpjXM8HGY35jXxo8mWRjAp7zLRz/FeKfM2zUK1mm9s4m11wzr2ngpeiHfvMXGA3nMZP8Ui73zCfXdXkkXLMqmKU8EM6bZ5/a5BMyMiMHwjFDTBaZqG1yq3xgfh/zhNI7KW/Ll+YjRH+9rf+PyWc2WWYlyNuBFSFdNeK1QNCxRKDa/U2arDuWAGunYpK7UVUcAAAAAElFTkSuQmCC>

[image5]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADIAAAAYCAYAAAC4CK7hAAACO0lEQVR4Xu2WTajMURiHf0JR8t2VkElRSlZS6iqKsmFhQ7G4KzayIZKsZCvpspCykGwoJUVZyIZiIWGhFCULQikLycfv8Z7TnDnde81iuvOXeepp3jnnP9P7/s+nNGBAX9hrz9sb9kTRvt+uK743lrX2gf1ln9kL9p49YKfad3ZFfriJLLWPkq3Orj8wQhR3qu5oEnMUSb6sOwpmKUamsaMxxZ5UFMJbH49cCJ+NZFRRBGtgIqbZTXVjk3irKKSxU6ZbKAL/FZjaQ3UjdFvIfDu9bpxkNityvVt3QLeFXFWsk37zze6oG+G7/l5Iy26sG/vER7u6boSt9oc9otiKay4rTveanYrDc8Q+LNrP2Zv2ur1j5ynOqcP2RfHcZ7uh+P7UHlLcKujLkPQTuy99ni36OiB5tl5GhbtVhusIRZ62M4v2zGM7bHcrXgSwhu4rEl9p3yv+n/sZNwd2yMwruyjF6+2uFHNz+Jpi4JA+luIRjTOtSkic6nn7FNTS2COU4R5G8R8U026GvaX2Nr5HnQmxxvLI8czRFG+xP1MMjPKlFJPPNcXaROKeH8iz1b5/sYsstm8UBQHJPE8xvFb7nkbyCBRUFvJFMYKwvYiXKP6jp1y0q1J8W1EQ04+YUUQKzEkACbKuliumC2fBGbvNfkrP0MfLWKYYjTVqTyVeFiN8XO2X0BNIZKyDiXnPqDAaC6u+uYopnOOSBYoXwG+JM+UByBrMv58U2KmuaOI11ni4SbNh4MGqb8B/wW8U1Wnw1OeygAAAAABJRU5ErkJggg==>

[image6]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAC4AAAAZCAYAAABOxhwiAAACCElEQVR4Xu2WTShFQRTHjxAi8hEp6iUbGxZYWbCxlbBQ7JUkG6wsJMmGIpIUkmyVlGLxdpSNBSnZKFmQBSEp8f87M737Jtd75ePd8n7167175nbvmTMzd0YkSZIfoRvOw0044on3wDrPdWCohvvwDR7DRRiGfTAVXsEKe3MQKIOHxlB00wccAXZm3G1INGeiieW5DQZ27BK2uA2JIgWOiSbNqvqRIzpl+BsIauEjPBD/ahObeGDg8LPagVpw8cCkabbbEHRs4rEogOluMJHEm/iR/P104odjBWY68Q/iTXwDprnBX6YIzrhBS1g08UInbuGXZle09y4lsNwNGppgqxsU/3hINM7dmZTCQdH7i00simb4Cofk8+TWRLd9lzm4BVfhiUQvbp5lemGn6PNjxRvhLOyAUzADLsMb8zsZuTUaJnwuWvlr0YPVCzw1bS5toi8nNfDe08ZKXZh4vkQ65BfneYh7CN9TCdtNvB4+mf9fwiGqEq0uT4Uh+TxpLpRtiSzULtENzJIlOhIsAjsfK87rB7gHRz1xnkJvPdffxlbOwkPZOpyGufAZ9ps2dooLjPjF2Wnu3haOBAvG6bckuvY4fb4NK7cj+nDKig3DCdN+BxtER3DB3PNVnDs3O0IY49rhO1htxgdEp+aPwS8Kpw1f5v0i2Wt3s/KLE8bY5p2a7nOTJPk3vANux2LqWNGhnwAAAABJRU5ErkJggg==>

[image7]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADkAAAAZCAYAAACLtIazAAACvElEQVR4Xu2XS6hNURjHP3kkb5dIyKUMpNwBJSVdohiQZEAeA5QJd8iIkkQRpRiIgSSUMDHwKKcMKAOUUh5lIEqZKEJ5/H++tTrrrr3PdW7HZF/nV79Oe61z993fY629jlmbNgOGzfK0vCH3JeM75YLkupLMkw/kL/lMnpE1uUsOlu/krPjlqjFNPgp29p76A5Ul8EP5RJV4YR7E2HwiQBLeyjX5RBUYJA+aB0i1GjHKvG35rBzz5Wf50BpXEWKQlYQWpIqV3UyagQBxZD4xkIhB/o0OOTQf7AdL5TfrO6Frg40YIS/Ln3J5NtcnzQb5xFpv6bhDN+KTvJkPlsA9uFfTNBvkJTkkH+wnZP9HPpjQLSfmgxnDzRPBZ9PUzIOckI1H2HHvmL9qUlZZ/W+mWHG+W65OruPD1UrmYLock43BZLnE6kuFROWtyhxHTe5Rygrz7O6x4oPCBfOjXQrr5rh8ar6+7squMMf1SbldbpVzw/hU+UY+lpvCd+LcOnne/H5psq/K63K/vB3GOHGly4YAX8oeec88nlII7pV5RT+YH8q/y+dhLoWMbTR/r9LCMN4848CmsMG8cgQZ3717ze89O1wvNu8G2GH+vbgk8KycGea3mSeW4N6HMYgFAoK9JWfUp4tw+J5jXjV+fXRaMcCUL+bBAJsAQVFFEsUh/pxcH+Yhtmo8MRF0WpFFVr8fz/HRinsAbUryIySC//daXrHydm+JmvkD8yDHwtho87ZLGRY+eX3Ecy8BkaRJ8oR5F9A1JOqoeYXzzZDXB4nCI+Yb1EXrfQqjUHzvn3HfPCjW0+5knF8xtC/wbqUtgTaLlaOKXLM2caX8KhfKA+YbCOssskxeM68Ya/KUeXKpPF0TOSy3JNctQ9aoRBnjrLjFl12ny4E1xT1TqHD6P/h+2VuA3b2SPxzatPnf+A3cpHy/+8nqiAAAAABJRU5ErkJggg==>

[image8]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAD8AAAAZCAYAAACGqvb0AAADA0lEQVR4Xu2XTciMURTH//IR+cpHJBYvCxJJsRELC8SChQ2FDUKRYuEtUlOSsFCShXwmSSEbKxZThLJAEYlYiCIbxYJ8nJ9zj7nzTDOmvDTvmF/9m+e595nnnnPPOffeR+rQoUOB1aajpium3Vn7RtPs7L6tmGG6bfpuemg6Ziqbtpj6ml6bJsXD7cIE092kruqun5AJTMjeYkc78FTu3PBiR4LJeWVaVuzozfQx7ZE7TnTrMUSe/vy2DbNMH013VD/qEM63FaQyUW+7RawZcBwNLnb8D4Tzv2OkqX+xsYUYLffjQ7GjEc06f1+tXxrn5Ft10zTr/HlTv2Jji4Hjp4qNjSjLnR9VaA/YAa7Jt8ScJaZh2X1sgZwC56VftEi16wn3tNMfjJPbwDhLVf1unpuq2vcEPD9ZvmuxewUDTfNV3zctNH017VCtg3BWfsTNWW7ab3qQ7hnkgtzIdaaS6bTpomlX9hxslZfQBtM90wv5Aeqk6bn8e+Kg6Ub8Qb4N75MHiuN1wGQQ6VWmS6ZH8tqPPsbBnpumaam9Bpx+Js+At/KPmc+mx6kvh4+a9XKDKAUgC4g2bDaNNx1O9yPk6YgxGHBElXfSTp3y4UTk38jXlTXycSiz46aJ6fntpvfpGr6ZVqZrIs5HF2xKfUBgLqvxGeZXahFlZr9LtY7nfFJlYM77OBwwEXEM5p0YzLtKpgWpHViZw2CMvJp+g/hvrDVkUjld81xMFhD9SPnr8kA+MZ0wDUrtPUZZXucMjhFE7oDcUIyMNYDsIIPgjGloumYy8jRlUvKJAWo5X4y/yEtum3w8sgIiu/g9JC8ZxgrYogdk938MA+AIawUGLjatlWfAS1XS7J3cYCAd6cfxFfKUj+zaqdqtdLoqac77YkFjkogm9c7/w4Y58rWhpOotj+eiLHsEZnNsuqZk4gDULTeYyNddZVWdptDog2mMKmNEpkBuA5OQlwyQHcW2v0pelzlz5REBSoNyaLgI9TZmyhdMVIwk+/ot+fZDGk6p7u7Q4V/wA5/IjSBDK2nnAAAAAElFTkSuQmCC>

[image9]: <data:image/png;base64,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>

[image10]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAYCAYAAADzoH0MAAAAx0lEQVR4XmNgGDaAG43PAcXIQACImaFsViBmQ5Jj+I8FByHJCwLxaTT5IiR5MJCEShxGl0AC14FYHl0QBlgYIAZ8QpdggMhNB2JOdAl0ADLgG7ogENgC8SN0QWwA5j90cAKIhdEFsQFsBmgDsSuaGE7whAFiAA+UHw7ED+CyRICrDBADRKD8i0CcgZAmDBYyQAwwBmJzKCYJtDJADIgC4j1AzIgqTRj4MkAM+AvEfmhyRAFTBkg6mM8ASe8kA1Do16MLjoJhDwD8wyerqptEzQAAAABJRU5ErkJggg==>