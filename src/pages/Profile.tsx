import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase, TrainingFocus } from '@/lib/supabase';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  ArrowLeft, 
  User, 
  Dumbbell, 
  Calendar,
  Target,
  LogOut,
  Save,
  Info,
  Ruler,
  Scale
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function Profile() {
  const navigate = useNavigate();
  const { user, profile, signOut, refreshProfile } = useAuth();
  const { toast } = useToast();
  
  const [liftingDays, setLiftingDays] = useState<number>(profile?.lifting_days_per_week || 4);
  const [trainingFocus, setTrainingFocus] = useState<TrainingFocus>(profile?.training_focus || 'strength');
  const [heightIn, setHeightIn] = useState<string>(profile?.height_in?.toString() || '');
  const [weightLb, setWeightLb] = useState<string>(profile?.weight_lb?.toString() || '');
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (profile) {
      setLiftingDays(profile.lifting_days_per_week || 4);
      setTrainingFocus(profile.training_focus || 'strength');
      setHeightIn(profile.height_in?.toString() || '');
      setWeightLb(profile.weight_lb?.toString() || '');
    }
  }, [profile]);

  useEffect(() => {
    const originalDays = profile?.lifting_days_per_week || 4;
    const originalFocus = profile?.training_focus || 'strength';
    const originalHeight = profile?.height_in?.toString() || '';
    const originalWeight = profile?.weight_lb?.toString() || '';
    setHasChanges(
      liftingDays !== originalDays || 
      trainingFocus !== originalFocus ||
      heightIn !== originalHeight ||
      weightLb !== originalWeight
    );
  }, [liftingDays, trainingFocus, heightIn, weightLb, profile]);

  const showComingSoon = liftingDays !== 4 || trainingFocus !== 'strength';

  const handleSave = async () => {
    if (!supabase || !user) return;
    
    setIsSaving(true);
    const heightValue = heightIn ? parseInt(heightIn) : null;
    const weightValue = weightLb ? parseFloat(weightLb) : null;

    const { error } = await supabase
      .from('profiles')
      .update({
        lifting_days_per_week: liftingDays,
        training_focus: trainingFocus,
        height_in: heightValue,
        weight_lb: weightValue,
        updated_at: new Date().toISOString()
      })
      .eq('id', user.id);
    
    setIsSaving(false);
    
    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } else {
      toast({ title: 'Preferences Saved', description: 'Your training preferences have been updated.' });
      await refreshProfile();
      setHasChanges(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/week')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-lg font-mono font-bold">OPERATOR PROFILE</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-6 space-y-6">
        {/* User Info Card */}
        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-mono text-lg">
              <User className="w-5 h-5 text-primary" />
              OPERATOR INFO
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label className="text-xs text-muted-foreground font-mono">NAME</Label>
              <p className="font-mono">{profile?.full_name || 'Operator'}</p>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground font-mono">EMAIL</Label>
              <p className="font-mono text-sm">{user?.email || '-'}</p>
            </div>
          </CardContent>
        </Card>

        {/* Body Stats Card */}
        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-mono text-lg">
              <Scale className="w-5 h-5 text-primary" />
              BODY STATS
            </CardTitle>
            <CardDescription className="font-mono text-xs">
              Optional - helps with bodyweight exercise tracking
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Height */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2 text-sm font-mono">
                <Ruler className="w-4 h-4 text-primary" />
                HEIGHT (inches)
              </Label>
              <Input
                type="number"
                min={48}
                max={84}
                placeholder="e.g., 70"
                value={heightIn}
                onChange={(e) => setHeightIn(e.target.value)}
                className="bg-background/50 font-mono"
              />
              <p className="text-[10px] text-muted-foreground font-mono">
                Range: 48-84 inches (4'0" - 7'0")
              </p>
            </div>

            {/* Weight */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2 text-sm font-mono">
                <Scale className="w-4 h-4 text-primary" />
                WEIGHT (lb)
              </Label>
              <Input
                type="number"
                min={80}
                max={400}
                placeholder="e.g., 180"
                value={weightLb}
                onChange={(e) => setWeightLb(e.target.value)}
                className="bg-background/50 font-mono"
              />
              <p className="text-[10px] text-muted-foreground font-mono">
                Range: 80-400 lb
              </p>
            </div>

            {(!heightIn || !weightLb) && (
              <div className="bg-primary/5 border border-primary/20 rounded p-2">
                <p className="text-xs text-muted-foreground font-mono">
                  Add height and weight to improve bodyweight exercise tracking.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Training Preferences Card */}
        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-mono text-lg">
              <Dumbbell className="w-5 h-5 text-primary" />
              TRAINING PREFERENCES
            </CardTitle>
            <CardDescription className="font-mono text-xs">
              Configure your training schedule
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Lifting Days */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2 text-sm font-mono">
                <Calendar className="w-4 h-4 text-primary" />
                LIFTING DAYS PER WEEK
              </Label>
              <Select
                value={liftingDays.toString()}
                onValueChange={(val) => setLiftingDays(parseInt(val))}
              >
                <SelectTrigger className="bg-background/50 font-mono">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="3" className="font-mono">3 days</SelectItem>
                  <SelectItem value="4" className="font-mono">4 days</SelectItem>
                  <SelectItem value="5" className="font-mono">5 days</SelectItem>
                  <SelectItem value="6" className="font-mono">6 days</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Training Focus */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2 text-sm font-mono">
                <Target className="w-4 h-4 text-primary" />
                TRAINING FOCUS
              </Label>
              <Select
                value={trainingFocus}
                onValueChange={(val) => setTrainingFocus(val as TrainingFocus)}
              >
                <SelectTrigger className="bg-background/50 font-mono">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="strength" className="font-mono">Strength</SelectItem>
                  <SelectItem value="hypertrophy" className="font-mono">Hypertrophy</SelectItem>
                  <SelectItem value="general" className="font-mono">General Fitness</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Coming Soon Alert */}
            {showComingSoon && (
              <Alert className="border-primary/50 bg-primary/5">
                <Info className="h-4 w-4 text-primary" />
                <AlertTitle className="font-mono text-sm">ADDITIONAL PLANS COMING SOON</AlertTitle>
                <AlertDescription className="text-xs text-muted-foreground">
                  Currently, only the 4-day Strength program is available. Your preferences will be saved and used when new programs launch.
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* Save Button - Floating when changes detected */}
        {hasChanges && (
          <Card className="bg-primary/10 border-primary/50 sticky bottom-20">
            <CardContent className="py-3">
              <Button 
                className="w-full font-mono" 
                onClick={handleSave}
                disabled={isSaving}
              >
                <Save className="w-4 h-4 mr-2" />
                {isSaving ? 'SAVING...' : 'SAVE CHANGES'}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Sign Out */}
        <Card className="bg-card/50 border-border/50">
          <CardContent className="py-4">
            <Button 
              variant="outline" 
              className="w-full text-destructive border-destructive/50 hover:bg-destructive/10"
              onClick={handleSignOut}
            >
              <LogOut className="w-4 h-4 mr-2" />
              SIGN OUT
            </Button>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
