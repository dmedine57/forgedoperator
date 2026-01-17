import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { MessageSquare, Bug, Lightbulb, HelpCircle, Send, Loader2 } from 'lucide-react';

type FeedbackType = 'bug' | 'feature' | 'other';

export default function FeedbackForm() {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [type, setType] = useState<FeedbackType>('feature');
  const [message, setMessage] = useState('');
  const [includeDiagnostics, setIncludeDiagnostics] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const getDeviceInfo = () => {
    if (!includeDiagnostics) return null;
    
    return {
      userAgent: navigator.userAgent,
      language: navigator.language,
      platform: navigator.platform,
      screenWidth: window.screen.width,
      screenHeight: window.screen.height,
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
      timestamp: new Date().toISOString(),
    };
  };

  const handleSubmit = async () => {
    if (!message.trim()) {
      toast({
        variant: 'destructive',
        title: 'Message Required',
        description: 'Please enter your feedback message.',
      });
      return;
    }

    if (!supabase) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Database connection not available.',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const deviceInfo = getDeviceInfo();
      
      const { error } = await supabase
        .from('user_feedback')
        .insert({
          user_id: user?.id || null,
          type,
          message: message.trim(),
          route: includeDiagnostics ? window.location.pathname : null,
          app_version: '1.0.0',
          metadata: deviceInfo,
        });

      if (error) throw error;

      // Send email notification
      try {
        await supabase.functions.invoke('notify-feedback', {
          body: {
            type,
            message: message.trim(),
            route: includeDiagnostics ? window.location.pathname : null,
            userEmail: user?.email,
            metadata: deviceInfo,
          },
        });
      } catch (emailError) {
        console.error('Failed to send email notification:', emailError);
        // Don't fail the whole submission if email fails
      }

      toast({
        title: 'Feedback Sent',
        description: 'Thank you for your feedback!',
      });

      // Reset form
      setMessage('');
      setType('feature');
    } catch (error) {
      console.error('Failed to submit feedback:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to submit feedback. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const typeConfig = {
    bug: { icon: Bug, label: 'Bug Report', color: 'text-destructive' },
    feature: { icon: Lightbulb, label: 'Feature Request', color: 'text-yellow-500' },
    other: { icon: HelpCircle, label: 'Other', color: 'text-muted-foreground' },
  };

  return (
    <Card className="bg-card/50 border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-mono text-lg">
          <MessageSquare className="w-5 h-5 text-primary" />
          PROVIDE FEEDBACK
        </CardTitle>
        <CardDescription className="font-mono text-xs">
          Help us improve by reporting bugs or suggesting features
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Type Selector */}
        <div className="space-y-2">
          <Label className="font-mono text-xs text-muted-foreground">FEEDBACK TYPE</Label>
          <Select value={type} onValueChange={(val) => setType(val as FeedbackType)}>
            <SelectTrigger className="bg-background/50 font-mono">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(typeConfig) as FeedbackType[]).map((t) => {
                const config = typeConfig[t];
                const Icon = config.icon;
                return (
                  <SelectItem key={t} value={t} className="font-mono">
                    <span className="flex items-center gap-2">
                      <Icon className={`w-4 h-4 ${config.color}`} />
                      {config.label}
                    </span>
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        </div>

        {/* Message */}
        <div className="space-y-2">
          <Label className="font-mono text-xs text-muted-foreground">MESSAGE</Label>
          <Textarea
            placeholder={
              type === 'bug'
                ? 'Describe the issue you encountered...'
                : type === 'feature'
                ? 'Describe the feature you\'d like to see...'
                : 'What\'s on your mind?'
            }
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="bg-background/50 font-mono text-sm min-h-[120px] resize-none"
          />
        </div>

        {/* Diagnostics Toggle */}
        <div className="flex items-center justify-between bg-muted/30 rounded-lg p-3">
          <div>
            <Label htmlFor="diagnostics-toggle" className="font-mono text-sm">
              Include diagnostics
            </Label>
            <p className="text-xs text-muted-foreground font-mono">
              Device info & current page to help debug
            </p>
          </div>
          <Switch
            id="diagnostics-toggle"
            checked={includeDiagnostics}
            onCheckedChange={setIncludeDiagnostics}
          />
        </div>

        {/* Submit Button */}
        <Button
          onClick={handleSubmit}
          disabled={isSubmitting || !message.trim()}
          className="w-full font-mono"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Sending...
            </>
          ) : (
            <>
              <Send className="w-4 h-4 mr-2" />
              SEND FEEDBACK
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
