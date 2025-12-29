import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, Crosshair, User, Calendar, Dumbbell } from 'lucide-react';
import DebugLogoTrigger from '@/components/DebugLogoTrigger';
import OperatorDebugPanel from '@/components/OperatorDebugPanel';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Placeholder schedule data
const SCHEDULE = [
  { day: 'Sun', workout: null },
  { day: 'Mon', workout: { type: 'strength', title: 'Upper Body' } },
  { day: 'Tue', workout: { type: 'cardio', title: 'HIIT' } },
  { day: 'Wed', workout: null },
  { day: 'Thu', workout: { type: 'strength', title: 'Lower Body' } },
  { day: 'Fri', workout: { type: 'hybrid', title: 'Full Body' } },
  { day: 'Sat', workout: null },
];

export default function Week() {
  const { user, profile, signOut } = useAuth();
  const today = new Date().getDay();
  const [debugOpen, setDebugOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Debug Panel */}
      <OperatorDebugPanel isOpen={debugOpen} onClose={() => setDebugOpen(false)} />

      {/* Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <DebugLogoTrigger onTrigger={() => setDebugOpen(true)}>
            <div className="relative">
              <Shield className="w-8 h-8 text-primary" />
              <Crosshair className="w-4 h-4 text-accent absolute -bottom-0.5 -right-0.5" />
            </div>
            <div className="text-left">
              <h1 className="text-lg font-mono font-bold tracking-wider text-foreground">
                FORGED OPERATOR
              </h1>
              <p className="text-[10px] font-mono text-muted-foreground tracking-[0.2em]">
                WEEKLY OPERATIONS
              </p>
            </div>
          </DebugLogoTrigger>
          
          <Button
            variant="ghost" 
            size="icon"
            className="text-muted-foreground"
          >
            <User className="w-5 h-5" />
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-6">
        {/* Week Header */}
        <div className="flex items-center gap-2 mb-6">
          <Calendar className="w-5 h-5 text-primary" />
          <h2 className="text-xl font-mono font-bold">THIS WEEK</h2>
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 gap-2 mb-8">
          {DAYS.map((day, index) => (
            <div
              key={day}
              className={`text-center py-2 rounded font-mono text-xs ${
                index === today
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-card/50 text-muted-foreground'
              }`}
            >
              {day}
            </div>
          ))}
        </div>

        {/* Workout Cards */}
        <div className="space-y-3">
          {SCHEDULE.map((item, index) => (
            <Card
              key={item.day}
              className={`bg-card/50 border-border/50 transition-all ${
                index === today ? 'ring-1 ring-primary/50' : ''
              } ${!item.workout ? 'opacity-50' : ''}`}
            >
              <CardHeader className="py-3 px-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-10 h-10 rounded flex items-center justify-center font-mono text-sm ${
                        index === today
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {item.day}
                    </span>
                    <div>
                      <CardTitle className="font-mono text-sm">
                        {item.workout ? item.workout.title.toUpperCase() : 'REST DAY'}
                      </CardTitle>
                      <CardDescription className="font-mono text-xs">
                        {item.workout
                          ? item.workout.type.toUpperCase()
                          : 'Recovery & mobility'}
                      </CardDescription>
                    </div>
                  </div>
                  {item.workout && (
                    <Dumbbell className="w-5 h-5 text-primary" />
                  )}
                </div>
              </CardHeader>
            </Card>
          ))}
        </div>
      </main>

      {/* Bottom Nav */}
      <nav className="border-t border-border/50 bg-card/50 backdrop-blur-sm sticky bottom-0">
        <div className="container mx-auto px-4 py-3 flex items-center justify-around">
          <Button variant="ghost" className="flex flex-col items-center gap-1 h-auto py-2">
            <Calendar className="w-5 h-5 text-primary" />
            <span className="text-[10px] font-mono text-primary">WEEK</span>
          </Button>
          <Button variant="ghost" className="flex flex-col items-center gap-1 h-auto py-2" onClick={signOut}>
            <User className="w-5 h-5 text-muted-foreground" />
            <span className="text-[10px] font-mono text-muted-foreground">PROFILE</span>
          </Button>
        </div>
      </nav>
    </div>
  );
}
