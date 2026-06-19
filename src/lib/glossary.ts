// Glossary terms — kept in one file so the hub and detail page share data.
// Each term ships as a DefinedTerm via JSON-LD on its detail page for GEO.

export interface GlossaryEntry {
  term: string;
  shortDefinition: string;
  longDefinition: string;
  alsoKnownAs?: string[];
  relatedSlugs?: string[];
}

export const GLOSSARY_TERMS: Record<string, GlossaryEntry> = {
  'battle-rhythm': {
    term: 'Battle Rhythm',
    shortDefinition: 'A weekly training cadence that classifies every day as Hard, Controlled, or Recovery so intensity never accidentally stacks.',
    longDefinition:
      'Battle Rhythm is the scheduling system at the core of Forged Operator. Every day of the week is labeled Hard, Controlled, or Recovery, and each training modality (lifting, running, cycling, CrossFit) is placed according to the day\'s budget. This prevents the most common mistake in hybrid training — running hard intervals the day after a heavy squat session — and keeps cumulative strain manageable over a 4-week block.',
    alsoKnownAs: ['hard/easy split', 'intensity periodization'],
    relatedSlugs: ['hybrid-training', 'deload-week'],
  },
  'variant-rotation': {
    term: 'Variant Rotation (A/B/C/D)',
    shortDefinition: 'A 4-block rotation of exercise variants so the body keeps adapting and lifters avoid plateaus.',
    longDefinition:
      'Forged Operator rotates exercise and workout variants across four labeled blocks: A, B, C, and D. Each variant emphasizes a different stimulus — for example, A might be straight sets, B might be tempo work, C might be cluster sets, D might be a peak. Rotating variants every 4 weeks prevents accommodation, redistributes joint stress, and gives a built-in reason to deload between blocks.',
    relatedSlugs: ['deload-week'],
  },
  'deload-week': {
    term: 'Deload Week',
    shortDefinition: 'A planned reduction in training volume and intensity (typically every 4th week) to absorb fatigue and allow adaptation.',
    longDefinition:
      'A deload week deliberately drops training stress so the adaptations from the previous 3 weeks can express. In Forged Operator, every 4th week is a deterministic deload: working sets are reduced, top loads come down, and conditioning intensity is capped. Deloads are scheduled — not earned by feeling broken — which is why athletes on the system rarely hit the burnout cliff that ends most programs.',
    relatedSlugs: ['variant-rotation', 'fatigue-score'],
  },
  'rpe': {
    term: 'RPE (Rate of Perceived Exertion)',
    shortDefinition: 'A 1-10 scale for how hard a set or session felt, where 10 = no more reps possible.',
    longDefinition:
      'RPE (Rate of Perceived Exertion) lets you self-prescribe intensity without a 1RM test. The modern lifting scale runs 1-10: an RPE 8 set leaves 2 reps in reserve, RPE 9 leaves 1, RPE 10 is a true max. Forged Operator collects RPE after every working set; the fatigue system uses these scores plus volume and session type to decide when to warn, when to deload, and when to downgrade a peaking variant.',
    alsoKnownAs: ['rate of perceived exertion', 'borg scale'],
    relatedSlugs: ['fatigue-score'],
  },
  'hybrid-training': {
    term: 'Hybrid Training',
    shortDefinition: 'Training two or more modalities (e.g. lifting and running) in the same block while managing their combined demand.',
    longDefinition:
      'Hybrid training is the practice of pursuing strength and endurance — or any two competing qualities — inside a single program. The challenge is the interference effect: hard cardio and hard lifting compete for the same recovery budget. Forged Operator addresses this with the Battle Rhythm (intensity scheduling), shared fatigue scoring across modalities, and modality priority settings so the supporting work never undercuts the primary goal.',
    alsoKnownAs: ['concurrent training', 'hybrid athlete'],
    relatedSlugs: ['battle-rhythm', 'fatigue-score'],
  },
  'fatigue-score': {
    term: 'Fatigue Score',
    shortDefinition: 'A cumulative strain number combining load from all modalities, with 1-, 2-, and 3-day thresholds that trigger warnings.',
    longDefinition:
      'Forged Operator computes a fatigue (strain) score after every session using modality-specific weights, stack penalties for back-to-back hard days, and a daily decay rate. Three rolling windows — 1 day, 2 days, and 3 days — each have warning thresholds. Crossing the 3-day threshold can auto-downgrade a Peak (D) variant to a less demanding variant so you keep training instead of breaking down.',
    relatedSlugs: ['deload-week', 'rpe'],
  },
};
