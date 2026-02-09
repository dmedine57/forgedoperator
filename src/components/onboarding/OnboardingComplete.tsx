import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, Shield, Play, Heart } from 'lucide-react';

interface OnboardingCompleteProps {
  onBegin: () => void;
  isLoading: boolean;
  templateKey?: string;
}

export default function OnboardingComplete({ onBegin, isLoading, templateKey }: OnboardingCompleteProps) {
  const isAF = templateKey === 'af_4';

  return (
    <div className="space-y-6">
      <Card className="bg-card/80 backdrop-blur-sm border-primary/30">
        <CardHeader className="text-center pb-4">
          <div className="flex justify-center mb-4">
            <div className="relative">
              <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-primary" />
              </div>
              <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-success flex items-center justify-center">
                <Shield className="w-3 h-3 text-success-foreground" />
              </div>
            </div>
          </div>
          <CardTitle className="font-mono text-xl tracking-wider">MISSION INITIALIZED</CardTitle>
          <CardDescription className="font-mono text-sm">
            Your training programs have been deployed.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-center">
          {isAF && (
            <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 text-left space-y-2">
              <div className="flex items-center gap-2">
                <Heart className="w-4 h-4 text-primary shrink-0" />
                <p className="text-xs font-mono font-bold text-primary">ATHLETIC FOUNDATION</p>
              </div>
              <p className="text-xs font-mono text-muted-foreground italic">
                This program rewards consistency, not intensity. If you can recover and come back tomorrow, you're doing it right.
              </p>
            </div>
          )}

          <p className="text-sm font-mono text-muted-foreground">
            You can modify active tracks, training days, or pause programs at any time from your profile.
          </p>
          
          <Button
            onClick={onBegin}
            disabled={isLoading}
            className="w-full font-mono text-base py-6"
            size="lg"
          >
            {isLoading ? (
              'DEPLOYING...'
            ) : (
              <>
                <Play className="w-4 h-4 mr-2" />
                BEGIN WEEK ONE
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
