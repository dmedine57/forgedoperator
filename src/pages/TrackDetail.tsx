import { useParams, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Dumbbell, Footprints, Bike, Flame, Layers, Heart, Trophy, Waves, Shield,
  ArrowLeft, ArrowRight, Check, Calendar, TrendingUp, Target, 
  Clock, Repeat, AlertTriangle, Zap, Activity
} from 'lucide-react';
import AppLogo from '@/components/AppLogo';
import SEOHead from '@/components/SEOHead';

// SEO metadata for each track
// Titles must stay under ~40 chars so SEOHead's " | Forged Operator" suffix keeps total <60.
const trackSEO = {
  lift: {
    title: 'Lift Track',
    description: 'Build strength with periodized programming, auto-progression, and deload weeks. Choose from 3-day Full Body, 4-day Upper/Lower, or 5-day splits.'
  },
  run: {
    title: 'Run Track',
    description: 'Running plans from 5K to Half Marathon. Purpose-driven sessions with pace guidance, managed intensity, and progressive distance building.'
  },
  cycle: {
    title: 'Cycle Track',
    description: 'Structured cycling training for century rides, time trials, and sportives. Build endurance and power with planned progression.'
  },
  crossfit: {
    title: 'CrossFit Track',
    description: 'CrossFit with structure. 4-day programming with strength integration, metcon tracking, and fatigue management to prevent burnout.'
  },
  hybrid: {
    title: 'Hybrid Track',
    description: 'Train lifting, running, and cycling together. The Battle Rhythm coordinates modalities so they work together instead of competing.'
  },
  rebuild: {
    title: 'Rebuild Track',
    description: 'Restore movement confidence after surgery, injury, or extended layoff. Controlled tempo, low intensity, and progressive trust-building.'
  },
  hyrox: {
    title: 'Hyrox Track',
    description: 'Prepare for HYROX-style racing with structured running, functional stations, and fatigue-tolerant training. Lite and Pro programs available.'
  },
  swim: {
    title: 'Swim Track',
    description: 'Build continuous swimming distance with structured 8-week programs. Pace tracking, recovery structure, and progressive volume for 1600m confidence.'
  },
  'athletic-foundation': {
    title: 'Beachin',
    description: 'A 5-day glute-, hamstring-, and shoulder-focused program for a strong, athletic female physique. Alternates 4-week phases: Phase 1 (glute/quad + shoulder/back split with HIIT finisher) and Phase 2 Bikini Ready (Pull, Legs, Core+Glute circuit, Push, Glutes+Hams). Built-in active recovery and deload week.'
  }
};

// Per-track FAQs. Rendered on the page AND emitted as FAQPage JSON-LD for AEO.
const trackFAQs: Record<string, { question: string; answer: string }[]> = {
  lift: [
    { question: 'How many days per week is the Lift track?', answer: 'Choose 3-day Full Body, 4-day Upper/Lower, or 5-day muscle-group split. All include a planned deload every 4th week.' },
    { question: 'How does weight progression work?', answer: 'Loads auto-progress in ~5 lb increments after two consecutive successful sessions. Missed sessions pause progression instead of pushing through fatigue.' },
    { question: 'Do I need a barbell?', answer: 'A standard gym (barbell, plates, rack, dumbbells) covers all programs. Substitutions are listed in the exercise library when equipment is limited.' },
    { question: 'What is variant rotation?', answer: 'Exercise variants rotate A → B → C → D across 4-week blocks so your body keeps adapting and you avoid plateaus.' },
  ],
  run: [
    { question: 'What running plans are available?', answer: 'Running Base (3 days), Tactical 3-Mile, 5K (8 weeks), 10K (10 weeks), and Half Marathon Prep (12 weeks).' },
    { question: 'How are paces set?', answer: 'Pace targets are calculated from a baseline time you enter during onboarding, then refined as you log runs.' },
    { question: 'Can I combine running with lifting?', answer: 'Yes — use the Hybrid track, which schedules runs on days that complement your lifting intensity.' },
  ],
  cycle: [
    { question: 'What cycling plans are available?', answer: '2-day Base Cycling, 12-week Century Prep, 8-week 40K TT Prep, and 10-week 50-Mile Sportive plans.' },
    { question: 'Do I need a power meter?', answer: 'No. Sessions are prescribed by RPE and duration; power data is supported but not required.' },
  ],
  crossfit: [
    { question: 'How is this different from a regular CrossFit class?', answer: 'Intensity is managed week-over-week with A/B/C/D variant rotation and fatigue tracking, so you’re not max-effort every day.' },
    { question: 'Does every session include strength?', answer: 'Yes — every CrossFit session has a dedicated strength block before the metcon.' },
  ],
  hybrid: [
    { question: 'What is the Battle Rhythm?', answer: 'Every day of the week is classified Hard, Controlled, or Recovery. Lifting, running, and cycling are scheduled so hard days don’t stack.' },
    { question: 'Can I prioritize one modality?', answer: 'Yes — choose a primary focus and the supporting modalities are scheduled around it.' },
    { question: 'How is overall fatigue tracked?', answer: 'A cumulative strain score combines load from all modalities; 1-, 2-, and 3-day thresholds trigger warnings before you overreach.' },
  ],
  rebuild: [
    { question: 'Who is the Rebuild track for?', answer: 'People returning from surgery, injury, chronic pain, or an extended layoff who need to rebuild movement confidence before loading.' },
    { question: 'Is it safe with prior injuries?', answer: 'RPE is capped at 5-6, tempo is controlled (3-1-2), and high-risk movements like Olympic lifts and back squats are excluded. Consult your clinician for specifics.' },
  ],
  hyrox: [
    { question: 'What HYROX programs are included?', answer: 'Lite and Pro variants covering running blocks plus the eight functional stations (sled, burpee broad jump, sandbag lunges, etc.).' },
    { question: 'Do I need HYROX-specific equipment?', answer: 'A standard gym covers most work; sled and wall ball substitutions are provided when equipment is limited.' },
  ],
  swim: [
    { question: 'I can barely swim a lap — is this for me?', answer: 'Yes. The 8-week program builds from short intervals to continuous 1600m with structured recovery between sessions.' },
    { question: 'How are paces tracked?', answer: 'Log time per distance per set; the app tracks pace trends and progression across the block.' },
  ],
  'athletic-foundation': [
    { question: 'Who is this program for?', answer: 'Anyone — but the programming is biased toward glutes, hamstrings, and shoulders to build a strong, athletic female physique. Loads scale from Beginner to Performance.' },
    { question: 'What does the week look like?', answer: '5 training days with a built-in active recovery day. Phase 1: Day 1 lower glute/quad, Day 2 upper shoulders/back, Day 3 active recovery, Day 4 lower glute/hamstring, Day 5 upper + HIIT. Phase 2 (Bikini Ready): Pull, Legs, Core+Glute circuit, Push, Glutes+Hams.' },
    { question: 'How do the phases rotate?', answer: 'Every 4-week block alternates. Block 1 = Phase 1 Beachin, Block 2 = Phase 2 Bikini Ready, then back to Phase 1. Week 4 of every block is a planned deload. Warmups, activations, and cooldowns stay consistent across phases.' },
  ],
};

const trackData = {
  lift: {
    icon: Dumbbell,
    title: 'LIFT',
    subtitle: 'Structured Strength Programming',
    heroDescription: 'A methodical approach to building strength with planned progression, deload weeks, and fatigue management. No more random workouts—every session has purpose.',
    whyItWorks: {
      title: 'Why This Track Works',
      points: [
        {
          icon: Calendar,
          title: 'Periodized Programming',
          description: 'Your training follows a 4-week block structure with progressive overload. Week 4 is always a planned deload to prevent burnout and promote adaptation.'
        },
        {
          icon: Repeat,
          title: 'Variant Rotation (A/B/C/D)',
          description: 'Exercise variants rotate across blocks to prevent plateaus and ensure balanced development. Your body never fully adapts—you keep progressing.'
        },
        {
          icon: TrendingUp,
          title: 'Auto-Progression',
          description: 'Hit your targets? Weight goes up next session. Miss them? The system adjusts. No guesswork about when to add load.'
        },
        {
          icon: AlertTriangle,
          title: 'Fatigue Awareness',
          description: 'RPE tracking and volume monitoring help identify when you need to back off before injury or overtraining occurs.'
        }
      ]
    },
    templates: [
      {
        name: '3-Day Full Body (FB3)',
        days: 3,
        description: 'Hit every major movement pattern three times per week. Ideal for busy schedules or those who want more recovery between sessions.',
        structure: ['Day A: Squat + Horizontal Push/Pull', 'Day B: Hinge + Vertical Push/Pull', 'Day C: Unilateral + Accessories']
      },
      {
        name: '4-Day Upper/Lower (UL4)',
        days: 4,
        description: 'Classic split for balanced development. Train each muscle group twice per week with adequate recovery.',
        structure: ['Upper A: Horizontal Focus', 'Lower A: Squat Focus', 'Upper B: Vertical Focus', 'Lower B: Hinge Focus']
      },
      {
        name: '5-Day Muscle Group Split (MG5)',
        days: 5,
        description: 'Higher volume per muscle group for those prioritizing hypertrophy alongside strength.',
        structure: ['Chest', 'Back', 'Shoulders', 'Legs', 'Arms']
      }
    ],
    weekLooksLike: [
      { day: 'Mon', type: 'Upper A', intensity: 'Hard' },
      { day: 'Tue', type: 'Lower A', intensity: 'Hard' },
      { day: 'Wed', type: 'Recovery', intensity: 'Off' },
      { day: 'Thu', type: 'Upper B', intensity: 'Controlled' },
      { day: 'Fri', type: 'Lower B', intensity: 'Controlled' },
      { day: 'Sat', type: 'Recovery', intensity: 'Off' },
      { day: 'Sun', type: 'Recovery', intensity: 'Off' }
    ],
    features: [
      'Warm-up and cool-down protocols included',
      'Exercise library with form cues and substitutions',
      'Personal records tracking',
      'Session RPE and notes logging',
      'Deload weeks automatically scheduled'
    ]
  },
  run: {
    icon: Footprints,
    title: 'RUN',
    subtitle: 'Durability Through Structure',
    heroDescription: 'Build running durability without the guesswork. Every run has a purpose—easy days stay easy, hard days are structured, and recovery is planned.',
    whyItWorks: {
      title: 'Why This Track Works',
      points: [
        {
          icon: Target,
          title: 'Purpose-Driven Sessions',
          description: 'Each run is classified: Easy, Tempo, Intervals, or Long. No more "just running"—every session builds toward a goal.'
        },
        {
          icon: Clock,
          title: 'Pacing Guidance',
          description: 'Sessions come with target paces based on your baseline. Run the right intensity for the adaptation you want.'
        },
        {
          icon: Zap,
          title: 'Managed Intensity',
          description: 'Hard sessions are balanced with recovery. The system prevents the common mistake of running every day at medium effort.'
        },
        {
          icon: Calendar,
          title: 'Progressive Distance',
          description: 'Weekly volume builds gradually. Long runs extend week over week until a recovery week resets the cycle.'
        }
      ]
    },
    templates: [
      {
        name: 'Running Base (3 days)',
        days: 3,
        description: 'Build aerobic capacity with a balanced mix of easy running, speed work, and long runs.',
        structure: ['Easy Run: 30-45 min', 'Intervals: Speed development', 'Long Run: Endurance building']
      },
      {
        name: 'Tactical 3-Mile',
        days: 3,
        description: 'Prepare for military fitness tests with focused speed and pacing work.',
        structure: ['Easy Run', 'Speed Intervals', 'Time Trial Practice']
      },
      {
        name: '5K Training (8 weeks)',
        days: 4,
        description: 'Prepare for your best 5K with structured speed and tempo work.',
        structure: ['Easy Run', 'Tempo Intervals', 'Speed Work', 'Long Run']
      },
      {
        name: '10K Training (10 weeks)',
        days: 4,
        description: 'Build speed endurance for a strong 10K performance.',
        structure: ['Easy Run', 'Tempo Run', 'Interval Work', 'Long Run']
      },
      {
        name: 'Half Marathon Prep (12 weeks)',
        days: 4,
        description: 'Build the endurance and pacing for 13.1 miles.',
        structure: ['Easy Run', 'Tempo Run', 'Easy/Recovery', 'Long Run']
      }
    ],
    weekLooksLike: [
      { day: 'Mon', type: 'Rest', intensity: 'Off' },
      { day: 'Tue', type: 'Easy Run', intensity: 'Recovery' },
      { day: 'Wed', type: 'Rest', intensity: 'Off' },
      { day: 'Thu', type: 'Intervals', intensity: 'Hard' },
      { day: 'Fri', type: 'Rest', intensity: 'Off' },
      { day: 'Sat', type: 'Long Run', intensity: 'Controlled' },
      { day: 'Sun', type: 'Rest', intensity: 'Off' }
    ],
    features: [
      'Session types: Easy, Tempo, Intervals, Long',
      'Pace guidance based on baseline times',
      'Distance and duration tracking',
      'RPE logging for each run',
      'Integration with lifting schedule'
    ]
  },
  cycle: {
    icon: Bike,
    title: 'CYCLE',
    subtitle: 'Endurance With Purpose',
    heroDescription: 'Structured cycling for riders who want more than "just ride more." Build endurance, improve power, and peak for events with planned training.',
    whyItWorks: {
      title: 'Why This Track Works',
      points: [
        {
          icon: Target,
          title: 'Session Variety',
          description: 'Base rides, intervals, tempo efforts, and long endurance days. Each serves a specific physiological purpose.'
        },
        {
          icon: Calendar,
          title: 'Event-Focused Options',
          description: 'Plans for century rides, time trials, and sportives. Training builds toward your goal event.'
        },
        {
          icon: TrendingUp,
          title: 'Progressive Volume',
          description: 'Weekly training stress increases gradually, with recovery weeks built in to absorb the work.'
        },
        {
          icon: Zap,
          title: 'Quality Over Quantity',
          description: 'Not every ride needs to be hard. The system balances intensity to prevent fatigue accumulation.'
        }
      ]
    },
    templates: [
      {
        name: 'Base Cycling (2 days)',
        days: 2,
        description: 'Maintain or build cycling fitness with minimal time commitment.',
        structure: ['Endurance Ride', 'Intervals or Tempo']
      },
      {
        name: 'Century Prep (12 weeks)',
        days: 3,
        description: 'Build to 100 miles with progressive long rides and supporting sessions.',
        structure: ['Endurance Base', 'Tempo/Sweet Spot', 'Long Ride']
      },
      {
        name: '40K TT Prep (8 weeks)',
        days: 3,
        description: 'Time trial focused with threshold and VO2 work.',
        structure: ['Threshold Intervals', 'VO2 Efforts', 'Endurance Base']
      },
      {
        name: '50-Mile Sportive (10 weeks)',
        days: 3,
        description: 'Prepare for sportive events with progressive endurance and climbing work.',
        structure: ['Endurance Ride', 'Climbing Intervals', 'Long Ride']
      }
    ],
    weekLooksLike: [
      { day: 'Mon', type: 'Rest', intensity: 'Off' },
      { day: 'Tue', type: 'Intervals', intensity: 'Hard' },
      { day: 'Wed', type: 'Rest', intensity: 'Off' },
      { day: 'Thu', type: 'Tempo', intensity: 'Controlled' },
      { day: 'Fri', type: 'Rest', intensity: 'Off' },
      { day: 'Sat', type: 'Long Ride', intensity: 'Endurance' },
      { day: 'Sun', type: 'Rest', intensity: 'Off' }
    ],
    features: [
      'Session types: Endurance, Tempo, Intervals, Long',
      'Distance and duration tracking',
      'Event-specific training plans',
      'RPE logging',
      'Integration with other training modalities'
    ]
  },
  crossfit: {
    icon: Flame,
    title: 'CROSSFIT',
    subtitle: 'Managed Intensity',
    heroDescription: 'CrossFit with structure. Manage weekly intensity, track metcon performance, and prevent the burnout that comes from going hard every single day.',
    whyItWorks: {
      title: 'Why This Track Works',
      points: [
        {
          icon: Calendar,
          title: '4-Day Structure',
          description: 'Four training days per week with deliberate intensity variation. Not every day is a max effort.'
        },
        {
          icon: Repeat,
          title: 'A/B/C/D Rotation',
          description: 'Workout variants rotate to ensure balanced development across all domains—strength, gymnastics, and conditioning.'
        },
        {
          icon: TrendingUp,
          title: 'Strength Integration',
          description: 'Each session includes a strength component before the metcon. Build strength alongside conditioning.'
        },
        {
          icon: AlertTriangle,
          title: 'Fatigue Management',
          description: 'Track RPE and identify when intensity is accumulating. Scale workouts when needed to stay sustainable.'
        }
      ]
    },
    templates: [
      {
        name: 'CrossFit 4-Day',
        days: 4,
        description: 'Comprehensive CrossFit training with strength, skill, and conditioning in every session.',
        structure: ['Strength + Metcon (x4)', 'Varied time domains', 'Multiple modalities']
      }
    ],
    weekLooksLike: [
      { day: 'Mon', type: 'CF Day A', intensity: 'Hard' },
      { day: 'Tue', type: 'Rest', intensity: 'Off' },
      { day: 'Wed', type: 'CF Day B', intensity: 'Controlled' },
      { day: 'Thu', type: 'Rest', intensity: 'Off' },
      { day: 'Fri', type: 'CF Day C', intensity: 'Hard' },
      { day: 'Sat', type: 'CF Day D', intensity: 'Controlled' },
      { day: 'Sun', type: 'Rest', intensity: 'Off' }
    ],
    features: [
      'Strength portion every session',
      'Metcon with scaling options',
      'Score tracking (time, reps, rounds)',
      'Workout descriptions with standards',
      'RPE tracking for fatigue management'
    ]
  },
  hybrid: {
    icon: Layers,
    title: 'HYBRID',
    subtitle: 'The Battle Rhythm System',
    heroDescription: 'For athletes who lift AND run AND ride. The Battle Rhythm system coordinates multiple training modalities so they work together instead of competing for recovery.',
    whyItWorks: {
      title: 'Why This Track Works',
      points: [
        {
          icon: Calendar,
          title: 'Battle Rhythm Planning',
          description: 'Your week is structured into Hard, Controlled, and Recovery days. Each modality is scheduled according to intensity demands.'
        },
        {
          icon: Layers,
          title: 'Modality Coordination',
          description: 'Lifting, running, and cycling work together. Hard lifting days pair with easy cardio. Interval days are isolated.'
        },
        {
          icon: Target,
          title: 'Priority Setting',
          description: 'Choose your primary focus. Other modalities support rather than detract from your main goal.'
        },
        {
          icon: AlertTriangle,
          title: 'Cumulative Fatigue Tracking',
          description: "See total training load across all modalities. Identify when you're doing too much before it becomes a problem."
        }
      ]
    },
    templates: [
      {
        name: 'Lift + Run',
        days: 5,
        description: 'Combine structured strength training with running base building.',
        structure: ['3-4 lifting sessions', '2-3 running sessions', 'Coordinated intensity']
      },
      {
        name: 'Lift + Cycle',
        days: 5,
        description: 'Build strength while maintaining or improving cycling fitness.',
        structure: ['3-4 lifting sessions', '2-3 cycling sessions', 'Managed volume']
      },
      {
        name: 'Full Hybrid',
        days: 6,
        description: 'Lift, run, and ride with all modalities structured together.',
        structure: ['3 lifting sessions', '2 running sessions', '2 cycling sessions', 'Strategic stacking']
      }
    ],
    weekLooksLike: [
      { day: 'Mon', type: 'Lift Hard', intensity: 'Hard' },
      { day: 'Tue', type: 'Easy Run', intensity: 'Recovery' },
      { day: 'Wed', type: 'Lift Controlled', intensity: 'Controlled' },
      { day: 'Thu', type: 'Run Intervals', intensity: 'Hard' },
      { day: 'Fri', type: 'Lift Easy', intensity: 'Controlled' },
      { day: 'Sat', type: 'Long Ride', intensity: 'Endurance' },
      { day: 'Sun', type: 'Rest', intensity: 'Off' }
    ],
    features: [
      'Battle Rhythm daily classification',
      'Multi-modality weekly view',
      'Cumulative fatigue monitoring',
      'Conditioning auto-fill on rest days',
      'Flexible modality priority settings'
    ]
  },
  rebuild: {
    icon: Heart,
    title: 'REBUILD',
    subtitle: 'Foundational Movement Recovery',
    heroDescription: 'Restore movement confidence, mobility, and low-load strength while respecting pain, surgery history, and equipment limits. This is not about pushing limits—it\'s about rebuilding trust in your body.',
    whyItWorks: {
      title: 'Why This Track Works',
      points: [
        {
          icon: Shield,
          title: 'Protected Intensity',
          description: 'RPE capped at 5-6. No max loading, no forced progressions. Every session is designed to leave you feeling better, not broken down.'
        },
        {
          icon: Clock,
          title: 'Tempo Over Load',
          description: 'Controlled tempo (3-1-2) builds muscle control and joint stability. Weight is the last variable we increase—control comes first.'
        },
        {
          icon: Activity,
          title: 'Earned Progression',
          description: 'Progress through Control → Volume → Range of Motion → Load. Your body earns each stage before moving to the next.'
        },
        {
          icon: AlertTriangle,
          title: 'Safety First',
          description: 'Movement selection avoids high-risk patterns. No barbell back squats, Olympic lifts, or plyometrics. Bands and bodyweight lead the way.'
        }
      ]
    },
    templates: [
      {
        name: 'Foundational Rebuild (4 days)',
        days: 4,
        description: 'A complete reconditioning program for those returning from surgery, managing chronic pain, or rebuilding after extended time away from training.',
        structure: ['Day 1: Upper Body (Push/Pull Balance)', 'Day 2: Lower Body (Squat/Hinge Patterns)', 'Day 3: Mobility + Conditioning', 'Day 4: Full Body Control']
      }
    ],
    weekLooksLike: [
      { day: 'Mon', type: 'Upper Rebuild', intensity: 'Controlled' },
      { day: 'Tue', type: 'Rest', intensity: 'Off' },
      { day: 'Wed', type: 'Lower Rebuild', intensity: 'Controlled' },
      { day: 'Thu', type: 'Rest', intensity: 'Off' },
      { day: 'Fri', type: 'Mobility + Conditioning', intensity: 'Recovery' },
      { day: 'Sat', type: 'Full Body Control', intensity: 'Controlled' },
      { day: 'Sun', type: 'Rest', intensity: 'Off' }
    ],
    features: [
      'RPE capped at 5-6 for all exercises',
      'Tempo prescriptions on every movement',
      'Breathing and mobility finishers included',
      'Scapular and core stability focus',
      'No high-risk or max-effort movements'
    ]
  },
  hyrox: {
    icon: Trophy,
    title: 'HYROX',
    subtitle: 'Hybrid Racing Preparation',
    heroDescription: 'Prepare for HYROX-style racing: sustained running combined with fixed functional stations under fatigue. Two programs available—Lite for beginners, Pro for competitive athletes.',
    whyItWorks: {
      title: 'Why This Track Works',
      points: [
        {
          icon: Target,
          title: 'Race-Specific Training',
          description: 'Every session mimics race demands: running between stations, sled work, carries, wall balls. You train exactly what you race.'
        },
        {
          icon: Repeat,
          title: 'Controlled Progression',
          description: '8-week cycles progress from accumulation through intensification to peak. Volume and intensity are managed to prevent overtraining.'
        },
        {
          icon: Activity,
          title: 'Running Under Fatigue',
          description: 'Learn to maintain running pace after lifting, carries, and station work. This is the separator in HYROX competition.'
        },
        {
          icon: Shield,
          title: 'Submaximal Strength',
          description: 'Strength work stays at 70-85%. No max lifts, no failed reps. Strength supports racing—it doesn\'t compete with it.'
        }
      ]
    },
    templates: [
      {
        name: 'HYROX Operator Lite',
        days: 5,
        description: 'For beginners and intermediate athletes. Build aerobic capacity, pacing discipline, and functional strength without burnout.',
        structure: ['Day 1: Strength + Short Engine', 'Day 2: Run Intervals + Core', 'Day 3: HYROX Stations (scaled)', 'Day 4: Strength Endurance + Carries', 'Day 5: Zone 2 (optional)']
      },
      {
        name: 'HYROX Operator Pro',
        days: 6,
        description: 'For experienced hybrid athletes preparing for HYROX Open, Pro, or Elite divisions. Race-specific intensity.',
        structure: ['Day 1: Heavy Strength + Engine', 'Day 2: Run Intervals + Pull', 'Day 3: HYROX Chipper', 'Day 4: Strength Endurance', 'Day 5: Long Engine', 'Day 6: Zone 2/Simulation']
      }
    ],
    weekLooksLike: [
      { day: 'Mon', type: 'Strength + Engine', intensity: 'Hard' },
      { day: 'Tue', type: 'Run Intervals', intensity: 'Controlled' },
      { day: 'Wed', type: 'HYROX Stations', intensity: 'Hard' },
      { day: 'Thu', type: 'Carries + Endurance', intensity: 'Controlled' },
      { day: 'Fri', type: 'Long Engine', intensity: 'Endurance' },
      { day: 'Sat', type: 'Zone 2 / Simulation', intensity: 'Recovery' },
      { day: 'Sun', type: 'Rest', intensity: 'Off' }
    ],
    features: [
      'HYROX station simulation (sled, ski, carries, wall balls)',
      'Run intervals at projected race pace',
      'Strength capped at 70-85% (no max lifts)',
      '8-week periodized cycles with deload',
      'Coach notes for every week phase'
    ]
  },
  swim: {
    icon: Waves,
    title: 'SWIM',
    subtitle: 'Progressive Distance Building',
    heroDescription: 'Build continuous swimming distance and confidence with structured 8-week programs. Every session has a purpose—technique days stay controlled, distance days build progressively, and recovery is planned.',
    whyItWorks: {
      title: 'Why This Track Works',
      points: [
        {
          icon: Target,
          title: 'Purpose-Driven Sessions',
          description: 'Each swim is classified: Technique, Endurance, Intervals, or Distance Build. No more aimless laps—every session builds toward 1600m continuous.'
        },
        {
          icon: TrendingUp,
          title: 'Progressive Volume',
          description: 'Weekly meters increase gradually across 8 weeks. Distance builds week over week until a recovery week resets the cycle.'
        },
        {
          icon: Clock,
          title: 'Pace Tracking',
          description: 'Automated pace-per-100m calculations track your improvement over time. See trends and identify when you\'re getting faster.'
        },
        {
          icon: Calendar,
          title: '2-Day or 3-Day Options',
          description: 'Choose the frequency that fits your schedule. Both options build toward the same 1600m distance goal with appropriate progression.'
        }
      ]
    },
    templates: [
      {
        name: 'Swim Operator 2-Day',
        days: 2,
        description: 'Build swimming confidence and distance with two focused sessions per week. Ideal for hybrid athletes adding swim to their training.',
        structure: ['Day 1: Technique + Intervals', 'Day 2: Distance Build']
      },
      {
        name: 'Swim Operator 3-Day',
        days: 3,
        description: 'Accelerated distance building with three sessions per week. More volume and faster progression toward 1600m.',
        structure: ['Day 1: Technique + Drills', 'Day 2: Interval Training', 'Day 3: Distance Build']
      }
    ],
    weekLooksLike: [
      { day: 'Mon', type: 'Rest', intensity: 'Off' },
      { day: 'Tue', type: 'Technique', intensity: 'Controlled' },
      { day: 'Wed', type: 'Rest', intensity: 'Off' },
      { day: 'Thu', type: 'Intervals', intensity: 'Hard' },
      { day: 'Fri', type: 'Rest', intensity: 'Off' },
      { day: 'Sat', type: 'Distance Build', intensity: 'Endurance' },
      { day: 'Sun', type: 'Rest', intensity: 'Off' }
    ],
    features: [
      'Session types: Technique, Intervals, Distance Build',
      'Pace-per-100m tracking and trend analysis',
      'Distance and duration logging',
      'RPE tracking for every session',
      '8-week progressive program structure',
      'Integration with lifting and cardio schedules'
    ]
  },
  'athletic-foundation': {
    icon: Shield,
    title: 'ATHLETIC FOUNDATION',
    subtitle: 'Glute-, Hamstring- & Shoulder-Focused Strength',
    heroDescription: 'A 5-day split tailored toward the female physique — heavy on hip thrusts, RDLs, Bulgarians, cable kickbacks, lateral raises, and a HIIT finisher. Built to add shape and strength without burnout, with a scheduled active recovery day each week.',
    whyItWorks: {
      title: 'Why This Track Works',
      points: [
        {
          icon: Shield,
          title: 'Glute & Hamstring Bias',
          description: 'Two lower-body days — one quad-led, one hamstring-led — with hip thrusts, RDLs, Bulgarian split squats, and cable kickbacks driving the work.'
        },
        {
          icon: Activity,
          title: 'Shoulder & Back Shape',
          description: 'DB presses, lateral raises (with drop sets), lat pulldowns, seated rows, and face pulls build the cap-and-V silhouette and bulletproof posture.'
        },
        {
          icon: Repeat,
          title: 'Scheduled Active Recovery',
          description: 'Day 3 is a real recovery day — walking, yoga, mobility, and breathwork — so the heavy lower days back up cleanly.'
        },
        {
          icon: TrendingUp,
          title: 'HIIT Finisher',
          description: 'Day 5 closes with a 4-round HIIT circuit (KB swings, burpees, DB thrusters, plank taps) for conditioning without sacrificing recovery.'
        }
      ]
    },
    templates: [
      {
        name: 'Phase 1 — Beachin (5 days, weeks 1–4)',
        days: 5,
        description: 'Glute-, hamstring-, and shoulder-focused 5-day split with a built-in active recovery day. Week 4 is a deload.',
        structure: [
          'Day 1: Lower Body — Glute & Quad Focus',
          'Day 2: Upper Body — Shoulders & Back Accent',
          'Day 3: Active Recovery (mobility, walk, yoga)',
          'Day 4: Lower Body — Glute & Hamstring Focus',
          'Day 5: Upper Body + HIIT Conditioning'
        ]
      },
      {
        name: 'Phase 2 — Bikini Ready (5 days, weeks 5–8)',
        days: 5,
        description: 'Push/pull/legs-style rotation with a midweek core + glute circuit. Same warmups, activations, and cooldowns as Phase 1. Week 4 is a deload.',
        structure: [
          'Day 1: Pull (Back & Biceps)',
          'Day 2: Legs (Quad & Glute Strength)',
          'Day 3: Core + Glute Circuit',
          'Day 4: Push (Chest, Shoulders, Triceps)',
          'Day 5: Glutes & Hamstrings'
        ]
      }
    ],
    weekLooksLike: [
      { day: 'Mon', type: 'Lower / Pull', intensity: 'Hard' },
      { day: 'Tue', type: 'Upper / Legs', intensity: 'Controlled' },
      { day: 'Wed', type: 'Active Recovery / Core Circuit', intensity: 'Recovery' },
      { day: 'Thu', type: 'Lower / Push', intensity: 'Hard' },
      { day: 'Fri', type: 'Upper + HIIT / Glutes+Hams', intensity: 'Controlled' },
      { day: 'Sat', type: 'Rest', intensity: 'Off' },
      { day: 'Sun', type: 'Rest', intensity: 'Off' }
    ],
    features: [
      'Glute & hamstring biased programming',
      'Shoulder & back accent for posture and shape',
      'Alternating Phase 1 / Phase 2 every 4-week block',
      'Phase 2 Bikini Ready adds push/pull/legs variety',
      'Scheduled active recovery + week 4 deload',
      'Variant auto-scaling (Beginner → Performance)'
    ]
  }
};

export default function TrackDetail() {
  const { trackId } = useParams<{ trackId: string }>();
  const navigate = useNavigate();
  
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [trackId]);
  
  const track = trackData[trackId as keyof typeof trackData];
  
  if (!track) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-muted-foreground">Track not found</p>
          <Button onClick={() => navigate('/')}>Back to Home</Button>
        </div>
      </div>
    );
  }

  const TrackIcon = track.icon;

  const getIntensityColor = (intensity: string) => {
    switch (intensity) {
      case 'Hard': return 'bg-destructive/20 text-destructive border-destructive/30';
      case 'Controlled': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'Recovery': case 'Endurance': return 'bg-primary/20 text-primary border-primary/30';
      case 'Off': return 'bg-muted/50 text-muted-foreground border-border/30';
      default: return 'bg-muted/50 text-muted-foreground border-border/30';
    }
  };

  const seo = trackSEO[trackId as keyof typeof trackSEO];
  
  // Breadcrumb data for structured data
  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'Training Tracks', path: '/#tracks' },
    { name: track.title, path: `/tracks/${trackId}` }
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {seo && (
        <SEOHead
          title={seo.title}
          description={seo.description}
          path={`/tracks/${trackId}`}
          breadcrumbs={breadcrumbs}
          faqs={trackFAQs[trackId as keyof typeof trackFAQs]}
        />
      )}
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <button 
            onClick={() => navigate('/')} 
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="font-mono text-sm">Back</span>
          </button>
          <div className="flex items-center gap-2">
            <AppLogo size="sm" />
            <span className="font-mono font-bold text-sm">FORGED OPERATOR</span>
          </div>
          <Button variant="outline" size="sm" className="font-mono text-xs" onClick={() => navigate('/login')}>
            Log In
          </Button>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-24 pb-12 md:pt-32 md:pb-16 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center">
              <TrackIcon className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-mono font-bold">{track.title}</h1>
              <p className="text-primary font-mono text-sm">{track.subtitle}</p>
            </div>
          </div>
          <p className="text-lg text-muted-foreground max-w-2xl">
            {track.heroDescription}
          </p>
          <div className="mt-8">
            <Button size="lg" className="font-mono" onClick={() => navigate('/login?tab=signup')}>
              Start This Track
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* Why It Works */}
      <section className="py-12 md:py-16 px-4 bg-card/30">
        <div className="max-w-4xl mx-auto space-y-8">
          <h2 className="text-2xl md:text-3xl font-mono font-bold">{track.whyItWorks.title}</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {track.whyItWorks.points.map((point, i) => (
              <Card key={i} className="bg-card/50 border-border/50">
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <point.icon className="w-5 h-5 text-primary" />
                    </div>
                    <h3 className="font-mono font-bold text-sm">{point.title}</h3>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">{point.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Program Templates */}
      <section className="py-12 md:py-16 px-4">
        <div className="max-w-4xl mx-auto space-y-8">
          <h2 className="text-2xl md:text-3xl font-mono font-bold">Available Programs</h2>
          <div className="space-y-4">
            {track.templates.map((template, i) => (
              <Card key={i} className="bg-card/50 border-border/50">
                <CardContent className="p-5 space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-mono font-bold">{template.name}</h3>
                      <p className="text-xs text-primary font-mono">{template.days} days/week</p>
                    </div>
                  </div>
                  <p className="text-muted-foreground text-sm">{template.description}</p>
                  <div className="flex flex-wrap gap-2">
                    {template.structure.map((item, j) => (
                      <span key={j} className="text-xs font-mono px-2 py-1 bg-muted/50 rounded border border-border/50">
                        {item}
                      </span>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Sample Week */}
      <section className="py-12 md:py-16 px-4 bg-card/30">
        <div className="max-w-4xl mx-auto space-y-8">
          <h2 className="text-2xl md:text-3xl font-mono font-bold">Sample Week</h2>
          <div className="grid grid-cols-7 gap-2">
            {track.weekLooksLike.map((day, i) => (
              <div key={i} className="text-center space-y-2">
                <span className="text-xs font-mono text-muted-foreground">{day.day}</span>
                <div className={`p-2 rounded-lg border ${getIntensityColor(day.intensity)}`}>
                  <span className="text-xs font-mono block truncate">{day.type}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-4 text-xs font-mono">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-destructive/50" />
              <span className="text-muted-foreground">Hard</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-yellow-500/50" />
              <span className="text-muted-foreground">Controlled</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-primary/50" />
              <span className="text-muted-foreground">Recovery/Endurance</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-muted/50" />
              <span className="text-muted-foreground">Off</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-12 md:py-16 px-4">
        <div className="max-w-4xl mx-auto space-y-8">
          <h2 className="text-2xl md:text-3xl font-mono font-bold">What's Included</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {track.features.map((feature, i) => (
              <div key={i} className="flex items-center gap-3 p-3 bg-card/30 rounded-lg border border-border/30">
                <Check className="w-4 h-4 text-primary flex-shrink-0" />
                <span className="text-sm text-muted-foreground">{feature}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ — rendered and emitted as FAQPage JSON-LD via SEOHead */}
      {trackFAQs[trackId as keyof typeof trackFAQs] && (
        <section className="py-12 md:py-16 px-4 bg-card/30">
          <div className="max-w-4xl mx-auto space-y-6">
            <h2 className="text-2xl md:text-3xl font-mono font-bold">Frequently Asked Questions</h2>
            <div className="space-y-4">
              {trackFAQs[trackId as keyof typeof trackFAQs].map((faq, i) => (
                <Card key={i} className="bg-card/50 border-border/50">
                  <CardContent className="p-5 space-y-2">
                    <h3 className="font-mono font-bold text-sm">{faq.question}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{faq.answer}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="py-16 md:py-24 px-4 bg-primary/5">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h2 className="text-2xl md:text-3xl font-mono font-bold">
            Ready to train with structure?
          </h2>
          <p className="text-muted-foreground">
            Start the {track.title} track today and stop guessing.
          </p>
          <Button size="lg" className="font-mono" onClick={() => navigate('/login?tab=signup')}>
            Create Your Account
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
          <p className="text-sm text-muted-foreground">
            Already have an account?{' '}
            <button onClick={() => navigate('/login')} className="text-primary hover:underline font-mono">
              Log in
            </button>
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-border/50">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <div className="flex items-center gap-2">
            <AppLogo size="sm" />
            <span className="font-mono font-bold text-sm">forgedoperator.com</span>
          </div>
          <p className="text-xs text-muted-foreground font-mono">
            Built for disciplined training. Not random workouts.
          </p>
        </div>
      </footer>
    </div>
  );
}
