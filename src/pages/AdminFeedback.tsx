import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { canAccessAdminUI } from '@/lib/adminAccess';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import {
  ArrowLeft,
  Inbox,
  Bug,
  Lightbulb,
  HelpCircle,
  Clock,
  CheckCircle,
  AlertCircle,
  Loader2,
  RefreshCw,
  Monitor,
  Calendar,
  User,
  Save,
} from 'lucide-react';
import { format } from 'date-fns';

type FeedbackType = 'bug' | 'feature' | 'other';
type FeedbackStatus = 'new' | 'triaged' | 'in_progress' | 'done';
type FeedbackPriority = 'low' | 'medium' | 'high' | 'critical';

interface FeedbackItem {
  id: string;
  user_id: string | null;
  type: FeedbackType;
  message: string;
  route: string | null;
  app_version: string | null;
  metadata: Record<string, unknown> | null;
  status: FeedbackStatus;
  priority: FeedbackPriority | null;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
}

const TYPE_CONFIG: Record<FeedbackType, { icon: React.ElementType; label: string; color: string }> = {
  bug: { icon: Bug, label: 'Bug', color: 'bg-destructive/20 text-destructive' },
  feature: { icon: Lightbulb, label: 'Feature', color: 'bg-yellow-500/20 text-yellow-500' },
  other: { icon: HelpCircle, label: 'Other', color: 'bg-muted text-muted-foreground' },
};

const STATUS_CONFIG: Record<FeedbackStatus, { icon: React.ElementType; label: string; color: string }> = {
  new: { icon: Clock, label: 'New', color: 'bg-blue-500/20 text-blue-400' },
  triaged: { icon: AlertCircle, label: 'Triaged', color: 'bg-orange-500/20 text-orange-400' },
  in_progress: { icon: Loader2, label: 'In Progress', color: 'bg-purple-500/20 text-purple-400' },
  done: { icon: CheckCircle, label: 'Done', color: 'bg-green-500/20 text-green-400' },
};

const PRIORITY_CONFIG: Record<FeedbackPriority, { label: string; color: string }> = {
  low: { label: 'Low', color: 'bg-muted text-muted-foreground' },
  medium: { label: 'Medium', color: 'bg-blue-500/20 text-blue-400' },
  high: { label: 'High', color: 'bg-orange-500/20 text-orange-400' },
  critical: { label: 'Critical', color: 'bg-destructive/20 text-destructive' },
};

export default function AdminFeedback() {
  const navigate = useNavigate();
  const { user, role, loading: authLoading } = useAuth();
  const { toast } = useToast();

  const [feedback, setFeedback] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<FeedbackStatus | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<FeedbackType | 'all'>('all');
  const [selectedFeedback, setSelectedFeedback] = useState<FeedbackItem | null>(null);
  const [editStatus, setEditStatus] = useState<FeedbackStatus>('new');
  const [editPriority, setEditPriority] = useState<FeedbackPriority | 'none'>('none');
  const [editNotes, setEditNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Check admin access
  const hasAccess = canAccessAdminUI(user?.id, role);

  // Redirect if not admin
  useEffect(() => {
    if (!authLoading && !hasAccess) {
      navigate('/week', { replace: true });
    }
  }, [authLoading, hasAccess, navigate]);

  // Fetch feedback
  const fetchFeedback = async () => {
    if (!supabase || !hasAccess) return;

    setLoading(true);
    const { data, error } = await supabase
      .from('user_feedback')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Failed to fetch feedback:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to load feedback.',
      });
    } else {
      setFeedback(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (hasAccess) {
      fetchFeedback();
    }
  }, [hasAccess]);

  // Filter feedback
  const filteredFeedback = useMemo(() => {
    return feedback.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      return true;
    });
  }, [feedback, statusFilter, typeFilter]);

  // Handle opening detail drawer
  const openDetail = (item: FeedbackItem) => {
    setSelectedFeedback(item);
    setEditStatus(item.status);
    setEditPriority(item.priority || 'none');
    setEditNotes(item.admin_notes || '');
  };

  // Handle saving changes
  const handleSave = async () => {
    if (!supabase || !selectedFeedback) return;

    setIsSaving(true);
    const { error } = await supabase
      .from('user_feedback')
      .update({
        status: editStatus,
        priority: editPriority === 'none' ? null : editPriority,
        admin_notes: editNotes || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', selectedFeedback.id);

    setIsSaving(false);

    if (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to update feedback.',
      });
    } else {
      toast({
        title: 'Feedback Updated',
        description: 'Changes saved successfully.',
      });
      setSelectedFeedback(null);
      fetchFeedback();
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!hasAccess) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
          <h1 className="font-mono text-xl mb-2">Not Authorized</h1>
          <p className="text-muted-foreground font-mono text-sm mb-4">
            You don't have permission to access this page.
          </p>
          <Button onClick={() => navigate('/week')} variant="outline">
            Return to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/profile')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-lg font-mono font-bold flex items-center gap-2">
              <Inbox className="w-5 h-5 text-primary" />
              FEEDBACK INBOX
            </h1>
            <p className="text-xs text-muted-foreground font-mono">
              {filteredFeedback.length} items
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={fetchFeedback} disabled={loading}>
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </header>

      {/* Filters */}
      <div className="sticky top-[57px] z-40 bg-background/95 backdrop-blur-sm border-b border-border/30 p-4">
        <div className="flex gap-2">
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as FeedbackStatus | 'all')}>
            <SelectTrigger className="w-[140px] font-mono text-xs">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="font-mono">All Status</SelectItem>
              {(Object.keys(STATUS_CONFIG) as FeedbackStatus[]).map((s) => (
                <SelectItem key={s} value={s} className="font-mono">
                  {STATUS_CONFIG[s].label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v as FeedbackType | 'all')}>
            <SelectTrigger className="w-[130px] font-mono text-xs">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="font-mono">All Types</SelectItem>
              {(Object.keys(TYPE_CONFIG) as FeedbackType[]).map((t) => (
                <SelectItem key={t} value={t} className="font-mono">
                  {TYPE_CONFIG[t].label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Feedback List */}
      <main className="flex-1 container mx-auto px-4 py-4 pb-24">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : filteredFeedback.length === 0 ? (
          <div className="text-center py-12">
            <Inbox className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="font-mono text-muted-foreground">No feedback found</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filteredFeedback.map((item) => {
              const typeConfig = TYPE_CONFIG[item.type];
              const statusConfig = STATUS_CONFIG[item.status];
              const TypeIcon = typeConfig.icon;
              const StatusIcon = statusConfig.icon;

              return (
                <Card
                  key={item.id}
                  className="bg-card/50 border-border/50 cursor-pointer hover:bg-card/80 transition-colors"
                  onClick={() => openDetail(item)}
                >
                  <CardContent className="p-3">
                    <div className="flex items-start gap-3">
                      <div className={`w-8 h-8 rounded-lg ${typeConfig.color} flex items-center justify-center shrink-0`}>
                        <TypeIcon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-mono line-clamp-2 mb-1">
                          {item.message}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono">
                          <Calendar className="w-3 h-3" />
                          {format(new Date(item.created_at), 'MMM d, yyyy')}
                          {item.route && (
                            <>
                              <span className="text-border">•</span>
                              <span className="truncate">{item.route}</span>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <Badge className={`${statusConfig.color} font-mono text-[10px]`}>
                          <StatusIcon className="w-3 h-3 mr-1" />
                          {statusConfig.label}
                        </Badge>
                        {item.priority && (
                          <Badge className={`${PRIORITY_CONFIG[item.priority].color} font-mono text-[10px]`}>
                            {PRIORITY_CONFIG[item.priority].label}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>

      {/* Detail Drawer */}
      <Drawer open={!!selectedFeedback} onOpenChange={(open) => !open && setSelectedFeedback(null)}>
        <DrawerContent className="max-h-[90vh]">
          {selectedFeedback && (
            <>
              <DrawerHeader>
                <div className="flex items-center gap-2">
                  <Badge className={TYPE_CONFIG[selectedFeedback.type].color}>
                    {TYPE_CONFIG[selectedFeedback.type].label}
                  </Badge>
                  <span className="text-xs text-muted-foreground font-mono">
                    {format(new Date(selectedFeedback.created_at), 'MMM d, yyyy h:mm a')}
                  </span>
                </div>
                <DrawerTitle className="font-mono text-left">Feedback Detail</DrawerTitle>
                <DrawerDescription className="text-left">
                  {selectedFeedback.user_id && (
                    <span className="flex items-center gap-1 text-xs font-mono">
                      <User className="w-3 h-3" />
                      {selectedFeedback.user_id.slice(0, 8)}...
                    </span>
                  )}
                </DrawerDescription>
              </DrawerHeader>

              <ScrollArea className="flex-1 px-4">
                <div className="space-y-4 pb-4">
                  {/* Message */}
                  <div>
                    <Label className="font-mono text-xs text-muted-foreground">MESSAGE</Label>
                    <p className="text-sm mt-1 p-3 bg-muted/30 rounded-lg">
                      {selectedFeedback.message}
                    </p>
                  </div>

                  {/* Diagnostics */}
                  {selectedFeedback.metadata && (
                    <div>
                      <Label className="font-mono text-xs text-muted-foreground flex items-center gap-1">
                        <Monitor className="w-3 h-3" />
                        DIAGNOSTICS
                      </Label>
                      <div className="text-xs font-mono mt-1 p-3 bg-muted/30 rounded-lg space-y-1">
                        {selectedFeedback.route && <p>Route: {selectedFeedback.route}</p>}
                        {(selectedFeedback.metadata as Record<string, unknown>).platform && (
                          <p>Platform: {String((selectedFeedback.metadata as Record<string, unknown>).platform)}</p>
                        )}
                        {(selectedFeedback.metadata as Record<string, unknown>).screenWidth && (
                          <p>
                            Screen: {String((selectedFeedback.metadata as Record<string, unknown>).screenWidth)}x
                            {String((selectedFeedback.metadata as Record<string, unknown>).screenHeight)}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Status */}
                  <div>
                    <Label className="font-mono text-xs text-muted-foreground">STATUS</Label>
                    <Select value={editStatus} onValueChange={(v) => setEditStatus(v as FeedbackStatus)}>
                      <SelectTrigger className="mt-1 font-mono">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {(Object.keys(STATUS_CONFIG) as FeedbackStatus[]).map((s) => (
                          <SelectItem key={s} value={s} className="font-mono">
                            {STATUS_CONFIG[s].label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Priority */}
                  <div>
                    <Label className="font-mono text-xs text-muted-foreground">PRIORITY</Label>
                    <Select value={editPriority} onValueChange={(v) => setEditPriority(v as FeedbackPriority | 'none')}>
                      <SelectTrigger className="mt-1 font-mono">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none" className="font-mono">Not Set</SelectItem>
                        {(Object.keys(PRIORITY_CONFIG) as FeedbackPriority[]).map((p) => (
                          <SelectItem key={p} value={p} className="font-mono">
                            {PRIORITY_CONFIG[p].label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Admin Notes */}
                  <div>
                    <Label className="font-mono text-xs text-muted-foreground">ADMIN NOTES</Label>
                    <Textarea
                      value={editNotes}
                      onChange={(e) => setEditNotes(e.target.value)}
                      placeholder="Internal notes about this feedback..."
                      className="mt-1 font-mono text-sm min-h-[80px] resize-none"
                    />
                  </div>
                </div>
              </ScrollArea>

              <DrawerFooter>
                <Button onClick={handleSave} disabled={isSaving} className="font-mono">
                  {isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      SAVE CHANGES
                    </>
                  )}
                </Button>
                <DrawerClose asChild>
                  <Button variant="outline" className="font-mono">Cancel</Button>
                </DrawerClose>
              </DrawerFooter>
            </>
          )}
        </DrawerContent>
      </Drawer>
    </div>
  );
}
