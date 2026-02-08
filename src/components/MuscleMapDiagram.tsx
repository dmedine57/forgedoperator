import { useState } from 'react';
import { type MuscleGroup } from '@/lib/muscleGroupData';

interface MuscleMapDiagramProps {
  primaryMuscles: MuscleGroup[];
  secondaryMuscles: MuscleGroup[];
}

const LABEL_MAP: Record<MuscleGroup, string> = {
  chest: 'Chest',
  front_delts: 'Front Delts',
  biceps: 'Biceps',
  forearms: 'Forearms',
  abs: 'Abs',
  obliques: 'Obliques',
  quads: 'Quads',
  hip_flexors: 'Hip Flexors',
  tibialis: 'Tibialis',
  traps: 'Traps',
  rear_delts: 'Rear Delts',
  lats: 'Lats',
  rhomboids: 'Rhomboids',
  lower_back: 'Lower Back',
  triceps: 'Triceps',
  glutes: 'Glutes',
  hamstrings: 'Hamstrings',
  calves: 'Calves',
};

const PRIMARY_COLOR = '#ef4444';
const SECONDARY_COLOR = '#eab308';
const UNTARGETED_COLOR = '#3a3a3a';
const BODY_COLOR = '#1a1a1a';
const HEAD_COLOR = '#111';

interface Region {
  group: MuscleGroup;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

const FRONT_REGIONS: Region[] = [
  { group: 'front_delts', cx: 50, cy: 58, rx: 11, ry: 8 },
  { group: 'front_delts', cx: 100, cy: 58, rx: 11, ry: 8 },
  { group: 'chest', cx: 63, cy: 76, rx: 12, ry: 10 },
  { group: 'chest', cx: 87, cy: 76, rx: 12, ry: 10 },
  { group: 'biceps', cx: 36, cy: 88, rx: 6, ry: 15 },
  { group: 'biceps', cx: 114, cy: 88, rx: 6, ry: 15 },
  { group: 'forearms', cx: 30, cy: 122, rx: 5, ry: 15 },
  { group: 'forearms', cx: 120, cy: 122, rx: 5, ry: 15 },
  { group: 'abs', cx: 75, cy: 112, rx: 8, ry: 22 },
  { group: 'obliques', cx: 60, cy: 112, rx: 5, ry: 16 },
  { group: 'obliques', cx: 90, cy: 112, rx: 5, ry: 16 },
  { group: 'hip_flexors', cx: 66, cy: 152, rx: 7, ry: 5 },
  { group: 'hip_flexors', cx: 84, cy: 152, rx: 7, ry: 5 },
  { group: 'quads', cx: 63, cy: 195, rx: 11, ry: 30 },
  { group: 'quads', cx: 87, cy: 195, rx: 11, ry: 30 },
  { group: 'tibialis', cx: 62, cy: 258, rx: 4, ry: 14 },
  { group: 'tibialis', cx: 88, cy: 258, rx: 4, ry: 14 },
];

const BACK_REGIONS: Region[] = [
  { group: 'traps', cx: 225, cy: 52, rx: 14, ry: 7 },
  { group: 'rear_delts', cx: 200, cy: 58, rx: 11, ry: 8 },
  { group: 'rear_delts', cx: 250, cy: 58, rx: 11, ry: 8 },
  { group: 'rhomboids', cx: 225, cy: 76, rx: 8, ry: 10 },
  { group: 'lats', cx: 210, cy: 96, rx: 11, ry: 18 },
  { group: 'lats', cx: 240, cy: 96, rx: 11, ry: 18 },
  { group: 'lower_back', cx: 225, cy: 128, rx: 8, ry: 15 },
  { group: 'triceps', cx: 186, cy: 88, rx: 6, ry: 15 },
  { group: 'triceps', cx: 264, cy: 88, rx: 6, ry: 15 },
  { group: 'glutes', cx: 214, cy: 162, rx: 11, ry: 11 },
  { group: 'glutes', cx: 236, cy: 162, rx: 11, ry: 11 },
  { group: 'hamstrings', cx: 212, cy: 205, rx: 11, ry: 30 },
  { group: 'hamstrings', cx: 238, cy: 205, rx: 11, ry: 30 },
  { group: 'calves', cx: 210, cy: 260, rx: 6, ry: 16 },
  { group: 'calves', cx: 240, cy: 260, rx: 6, ry: 16 },
];

// Simplified body silhouette path
const FRONT_BODY = `M 75 8 C 60 8 57 18 57 25 C 57 32 63 38 67 40 L 67 44 L 38 52 L 30 56 L 26 68 L 22 108 L 20 135 L 22 142 L 28 140 L 32 108 L 36 78 L 40 62 L 46 142 L 50 158 L 44 195 L 42 240 L 44 268 L 48 290 L 56 294 L 64 290 L 68 268 L 72 240 L 75 165 L 78 240 L 82 268 L 86 290 L 94 294 L 102 290 L 106 268 L 108 240 L 106 195 L 100 158 L 104 142 L 110 62 L 114 78 L 118 108 L 122 140 L 128 142 L 130 135 L 128 108 L 124 68 L 120 56 L 112 52 L 83 44 L 83 40 C 87 38 93 32 93 25 C 93 18 90 8 75 8 Z`;

const BACK_BODY = `M 225 8 C 210 8 207 18 207 25 C 207 32 213 38 217 40 L 217 44 L 188 52 L 180 56 L 176 68 L 172 108 L 170 135 L 172 142 L 178 140 L 182 108 L 186 78 L 190 62 L 196 142 L 200 158 L 194 195 L 192 240 L 194 268 L 198 290 L 206 294 L 214 290 L 218 268 L 222 240 L 225 165 L 228 240 L 232 268 L 236 290 L 244 294 L 252 290 L 256 268 L 258 240 L 256 195 L 250 158 L 254 142 L 260 62 L 264 78 L 268 108 L 272 140 L 278 142 L 280 135 L 278 108 L 274 68 L 270 56 L 262 52 L 233 44 L 233 40 C 237 38 243 32 243 25 C 243 18 240 8 225 8 Z`;

export function MuscleMapDiagram({ primaryMuscles, secondaryMuscles }: MuscleMapDiagramProps) {
  const [activeGroup, setActiveGroup] = useState<MuscleGroup | null>(null);

  const getColor = (group: MuscleGroup): string => {
    if (primaryMuscles.includes(group)) return PRIMARY_COLOR;
    if (secondaryMuscles.includes(group)) return SECONDARY_COLOR;
    return UNTARGETED_COLOR;
  };

  const isTargeted = (group: MuscleGroup) =>
    primaryMuscles.includes(group) || secondaryMuscles.includes(group);

  // Deduplicate regions for labels (use first occurrence per group)
  const frontLabels = FRONT_REGIONS.filter(
    (r, i, arr) => arr.findIndex(x => x.group === r.group) === i
  );
  const backLabels = BACK_REGIONS.filter(
    (r, i, arr) => arr.findIndex(x => x.group === r.group) === i
  );

  const handleTap = (group: MuscleGroup) => {
    setActiveGroup(prev => (prev === group ? null : group));
  };

  return (
    <div>
      <svg viewBox="0 0 300 300" className="w-full max-w-xs mx-auto">
        <rect width="300" height="300" fill="#111" rx="8" />

        <text x="75" y="298" textAnchor="middle" fill="#666" fontSize="8" fontFamily="monospace">FRONT</text>
        <text x="225" y="298" textAnchor="middle" fill="#666" fontSize="8" fontFamily="monospace">BACK</text>

        <path d={FRONT_BODY} fill={BODY_COLOR} />
        <path d={BACK_BODY} fill={BODY_COLOR} />

        <circle cx={75} cy={22} r={13} fill={HEAD_COLOR} />
        <circle cx={225} cy={22} r={13} fill={HEAD_COLOR} />

        {/* Front muscle regions */}
        {FRONT_REGIONS.map((r, i) => (
          <ellipse
            key={`f-${i}`}
            cx={r.cx} cy={r.cy} rx={r.rx} ry={r.ry}
            fill={getColor(r.group)}
            opacity={activeGroup && activeGroup !== r.group ? 0.4 : 0.9}
            onClick={() => handleTap(r.group)}
            className="cursor-pointer"
          />
        ))}

        {/* Back muscle regions */}
        {BACK_REGIONS.map((r, i) => (
          <ellipse
            key={`b-${i}`}
            cx={r.cx} cy={r.cy} rx={r.rx} ry={r.ry}
            fill={getColor(r.group)}
            opacity={activeGroup && activeGroup !== r.group ? 0.4 : 0.9}
            onClick={() => handleTap(r.group)}
            className="cursor-pointer"
          />
        ))}

        {/* Labels for targeted front muscles */}
        {frontLabels.filter(r => isTargeted(r.group)).map((r) => (
          <text
            key={`fl-${r.group}`}
            x={r.cx}
            y={r.cy + 3}
            textAnchor="middle"
            fill="white"
            fontSize="4.5"
            fontFamily="monospace"
            fontWeight="bold"
            pointerEvents="none"
            opacity={activeGroup === r.group ? 1 : 0}
          >
            {LABEL_MAP[r.group]}
          </text>
        ))}

        {/* Labels for targeted back muscles */}
        {backLabels.filter(r => isTargeted(r.group)).map((r) => (
          <text
            key={`bl-${r.group}`}
            x={r.cx}
            y={r.cy + 3}
            textAnchor="middle"
            fill="white"
            fontSize="4.5"
            fontFamily="monospace"
            fontWeight="bold"
            pointerEvents="none"
            opacity={activeGroup === r.group ? 1 : 0}
          >
            {LABEL_MAP[r.group]}
          </text>
        ))}
      </svg>

      {/* Active label callout */}
      {activeGroup && (
        <div className="text-center mt-1">
          <span className="text-xs font-mono px-2 py-0.5 rounded" style={{
            backgroundColor: primaryMuscles.includes(activeGroup) ? PRIMARY_COLOR : secondaryMuscles.includes(activeGroup) ? SECONDARY_COLOR : UNTARGETED_COLOR,
            color: 'white',
          }}>
            {LABEL_MAP[activeGroup]} — {primaryMuscles.includes(activeGroup) ? 'Primary' : 'Secondary'}
          </span>
        </div>
      )}

      {/* Legend */}
      <div className="flex justify-center gap-4 mt-3">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PRIMARY_COLOR }} />
          <span className="text-[10px] font-mono text-muted-foreground">Primary</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: SECONDARY_COLOR }} />
          <span className="text-[10px] font-mono text-muted-foreground">Secondary</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: UNTARGETED_COLOR }} />
          <span className="text-[10px] font-mono text-muted-foreground">Untargeted</span>
        </div>
      </div>
    </div>
  );
}
