import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { canAccessAdminUI } from '@/lib/adminAccess';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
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
  Users,
  Gift,
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
  RefreshCw,
  Search,
  User,
  Mail,
  Calendar,
  AlertCircle,
} from 'lucide-react';
import { format } from 'date-fns';

interface UserWithSubscription {
  user_id: string;
  email: string | null;
  full_name: string | null;
  status: string;
  plan: string | null;
  comp_access: boolean;
  comp_granted_at: string | null;
  trial_ends_at: string | null;
  current_period_end: string | null;
  created_at: string | null;
}

export default function AdminCompAccess() {
  const navigate = useNavigate();
  const { user, role, loading: authLoading } = useAuth();
  const { toast } = useToast();

  const [users, setUsers] = useState<UserWithSubscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState<UserWithSubscription | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [editCompAccess, setEditCompAccess] = useState(false);

  // Check admin access
  const hasAccess = canAccessAdminUI(user?.id, role);

  // Redirect if not admin
  useEffect(() => {
    if (!authLoading && !hasAccess) {
      navigate('/week', { replace: true });
    }
  }, [authLoading, hasAccess, navigate]);

  // Fetch users with subscription data
  const fetchUsers = async () => {
    if (!supabase || !hasAccess) return;

    setLoading(true);
    
    // Join profiles with subscription_status
    const { data, error } = await supabase
      .from('subscription_status')
      .select(`
        user_id,
        status,
        plan,
        comp_access,
        comp_granted_at,
        trial_ends_at,
        current_period_end
      `)
      .order('comp_access', { ascending: false });

    if (error) {
      console.error('Failed to fetch users:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to load users.',
      });
      setLoading(false);
      return;
    }

    // Fetch profile data separately
    const userIds = (data || []).map(d => d.user_id);
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, email, full_name, created_at')
      .in('id', userIds);

    const profileMap = new Map((profiles || []).map(p => [p.id, p]));

    const combined: UserWithSubscription[] = (data || []).map(sub => {
      const profile = profileMap.get(sub.user_id);
      return {
        ...sub,
        email: profile?.email || null,
        full_name: profile?.full_name || null,
        created_at: profile?.created_at || null,
      };
    });

    setUsers(combined);
    setLoading(false);
  };

  useEffect(() => {
    if (hasAccess) {
      fetchUsers();
    }
  }, [hasAccess]);

  // Filter users by search
  const filteredUsers = useMemo(() => {
    if (!searchQuery.trim()) return users;
    const query = searchQuery.toLowerCase();
    return users.filter(u => 
      u.email?.toLowerCase().includes(query) || 
      u.full_name?.toLowerCase().includes(query) ||
      u.user_id.toLowerCase().includes(query)
    );
  }, [users, searchQuery]);

  // Handle opening detail drawer
  const openDetail = (userRecord: UserWithSubscription) => {
    setSelectedUser(userRecord);
    setEditCompAccess(userRecord.comp_access || false);
  };

  // Handle saving changes
  const handleSave = async () => {
    if (!supabase || !selectedUser || !user) return;

    setIsSaving(true);
    
    const updateData: Record<string, unknown> = {
      comp_access: editCompAccess,
    };

    // If granting access, record who and when
    if (editCompAccess && !selectedUser.comp_access) {
      updateData.comp_granted_at = new Date().toISOString();
      updateData.comp_granted_by = user.id;
    }
    
    // If revoking access, clear the grant info
    if (!editCompAccess && selectedUser.comp_access) {
      updateData.comp_granted_at = null;
      updateData.comp_granted_by = null;
    }

    const { error } = await supabase
      .from('subscription_status')
      .update(updateData)
      .eq('user_id', selectedUser.user_id);

    setIsSaving(false);

    if (error) {
      console.error('Update error:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to update user access.',
      });
    } else {
      toast({
        title: editCompAccess ? 'Access Granted' : 'Access Revoked',
        description: `Comp access ${editCompAccess ? 'enabled' : 'disabled'} for this user.`,
      });
      setSelectedUser(null);
      fetchUsers();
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
              <Gift className="w-5 h-5 text-primary" />
              COMP ACCESS
            </h1>
            <p className="text-xs text-muted-foreground font-mono">
              {filteredUsers.filter(u => u.comp_access).length} users with free access
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={fetchUsers} disabled={loading}>
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </header>

      {/* Search */}
      <div className="sticky top-[57px] z-40 bg-background/95 backdrop-blur-sm border-b border-border/30 p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by email, name, or user ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 font-mono text-sm"
          />
        </div>
      </div>

      {/* User List */}
      <main className="flex-1 container mx-auto px-4 py-4 pb-24">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="text-center py-12">
            <Users className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="font-mono text-muted-foreground">No users found</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filteredUsers.map((userRecord) => (
              <Card
                key={userRecord.user_id}
                className="bg-card/50 border-border/50 cursor-pointer hover:bg-card/80 transition-colors"
                onClick={() => openDetail(userRecord)}
              >
                <CardContent className="p-3">
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                      userRecord.comp_access 
                        ? 'bg-primary/20 text-primary' 
                        : 'bg-muted text-muted-foreground'
                    }`}>
                      {userRecord.comp_access ? <Gift className="w-5 h-5" /> : <User className="w-5 h-5" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-mono font-medium truncate">
                        {userRecord.email || userRecord.user_id.slice(0, 8) + '...'}
                      </p>
                      <p className="text-xs text-muted-foreground font-mono truncate">
                        {userRecord.full_name || 'No name'}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge 
                          variant="outline" 
                          className={`font-mono text-[10px] ${
                            userRecord.status === 'active' || userRecord.status === 'ACTIVE'
                              ? 'border-green-500/50 text-green-400'
                              : userRecord.status === 'trialing' || userRecord.status === 'TRIAL'
                              ? 'border-blue-500/50 text-blue-400'
                              : 'border-muted-foreground/50 text-muted-foreground'
                          }`}
                        >
                          {userRecord.status}
                        </Badge>
                        {userRecord.plan && (
                          <Badge variant="outline" className="font-mono text-[10px]">
                            {userRecord.plan}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className="shrink-0">
                      {userRecord.comp_access ? (
                        <Badge className="bg-primary/20 text-primary font-mono text-xs">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          COMP
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="font-mono text-xs text-muted-foreground">
                          <XCircle className="w-3 h-3 mr-1" />
                          Standard
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      {/* Detail Drawer */}
      <Drawer open={!!selectedUser} onOpenChange={(open) => !open && setSelectedUser(null)}>
        <DrawerContent className="max-h-[90vh]">
          {selectedUser && (
            <>
              <DrawerHeader>
                <div className="flex items-center gap-2">
                  {selectedUser.comp_access ? (
                    <Badge className="bg-primary/20 text-primary">Comp Access</Badge>
                  ) : (
                    <Badge variant="outline">Standard</Badge>
                  )}
                </div>
                <DrawerTitle className="font-mono text-left">
                  {selectedUser.email || 'Unknown User'}
                </DrawerTitle>
                <DrawerDescription className="text-left font-mono text-xs">
                  {selectedUser.user_id}
                </DrawerDescription>
              </DrawerHeader>

              <div className="flex-1 overflow-y-auto px-4">
                <div className="space-y-4 pb-4">
                  {/* User Info */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 bg-muted/30 rounded-lg">
                      <Label className="font-mono text-xs text-muted-foreground flex items-center gap-1">
                        <User className="w-3 h-3" />
                        NAME
                      </Label>
                      <p className="text-sm font-mono mt-1">{selectedUser.full_name || 'Not set'}</p>
                    </div>
                    <div className="p-3 bg-muted/30 rounded-lg">
                      <Label className="font-mono text-xs text-muted-foreground flex items-center gap-1">
                        <Mail className="w-3 h-3" />
                        EMAIL
                      </Label>
                      <p className="text-sm font-mono mt-1 truncate">{selectedUser.email || 'Not set'}</p>
                    </div>
                  </div>

                  {/* Subscription Status */}
                  <div className="p-3 bg-muted/30 rounded-lg">
                    <Label className="font-mono text-xs text-muted-foreground">SUBSCRIPTION</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="font-mono">
                        {selectedUser.status}
                      </Badge>
                      {selectedUser.plan && (
                        <Badge variant="outline" className="font-mono">
                          {selectedUser.plan}
                        </Badge>
                      )}
                    </div>
                    {selectedUser.trial_ends_at && (
                      <p className="text-xs text-muted-foreground font-mono mt-2">
                        Trial ends: {format(new Date(selectedUser.trial_ends_at), 'MMM d, yyyy')}
                      </p>
                    )}
                    {selectedUser.current_period_end && (
                      <p className="text-xs text-muted-foreground font-mono mt-1">
                        Period ends: {format(new Date(selectedUser.current_period_end), 'MMM d, yyyy')}
                      </p>
                    )}
                  </div>

                  {/* Comp Access Toggle */}
                  <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="font-mono text-sm flex items-center gap-2">
                          <Gift className="w-4 h-4 text-primary" />
                          FREE ACCESS
                        </Label>
                        <p className="text-xs text-muted-foreground font-mono mt-1">
                          Grant complimentary access to this user
                        </p>
                      </div>
                      <Switch
                        checked={editCompAccess}
                        onCheckedChange={setEditCompAccess}
                      />
                    </div>
                    {selectedUser.comp_granted_at && selectedUser.comp_access && (
                      <p className="text-xs text-muted-foreground font-mono mt-3 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        Granted: {format(new Date(selectedUser.comp_granted_at), 'MMM d, yyyy h:mm a')}
                      </p>
                    )}
                  </div>

                  {/* Warning */}
                  {editCompAccess !== selectedUser.comp_access && (
                    <div className={`p-3 rounded-lg ${editCompAccess ? 'bg-green-500/10 border border-green-500/30' : 'bg-destructive/10 border border-destructive/30'}`}>
                      <p className="text-xs font-mono flex items-center gap-2">
                        {editCompAccess ? (
                          <>
                            <CheckCircle className="w-4 h-4 text-green-500" />
                            User will have full app access without payment
                          </>
                        ) : (
                          <>
                            <XCircle className="w-4 h-4 text-destructive" />
                            User will need a subscription to access the app
                          </>
                        )}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <DrawerFooter>
                <Button 
                  onClick={handleSave} 
                  disabled={isSaving || editCompAccess === selectedUser.comp_access}
                  className="font-mono"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      {editCompAccess ? 'Grant Access' : 'Revoke Access'}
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
