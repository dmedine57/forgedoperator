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
  Info
} from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function Profile() {
  const navigate = useNavigate();
  const { user, profile, signOut, refreshProfile } = useAuth();
  const { toast } = useToast();
  
  const [liftingDays, setLiftingDays] = useState<number>(profile?.lifting_days_per_week || 4);
  const [trainingFocus, setTrainingFocus] = useState<TrainingFocus>(profile?.training_focus || 'strength');
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (profile) {
      setLiftingDays(profile.lifting_days_per_week || 4);
      setTrainingFocus(profile.training_focus || 'strength');
    }
  }, [profile]);

  useEffect(() => {
    const originalDays = profile?.lifting_days_per_week || 4;
    const originalFocus = profile?.training_focus || 'strength';
    setHasChanges(liftingDays !== originalDays || trainingFocus !== originalFocus);
  }, [liftingDays, trainingFocus, profile]);

  const showComingSoon = liftingDays !== 4 || trainingFocus !== 'strength';

  const handleSave = async () => {
    if (!supabase || !user) return;
    
    setIsSaving(true);
    const { error } = await supabase
      .from('profiles')
      .update({
        lifting_days_per_week: liftingDays,
        training_focus: trainingFocus,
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

            {/* Save Button */}
            {hasChanges && (
              <Button 
                className="w-full" 
                onClick={handleSave}
                disabled={isSaving}
              >
                <Save className="w-4 h-4 mr-2" />
                {isSaving ? 'SAVING...' : 'SAVE PREFERENCES'}
              </Button>
            )}
          </CardContent>
        </Card>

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
