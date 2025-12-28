import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, Crosshair, LogOut, User, Target, Radio, Map } from 'lucide-react';

export default function Dashboard() {
  const { user, profile, role, signOut } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Shield className="w-8 h-8 text-primary" />
              <Crosshair className="w-4 h-4 text-accent absolute -bottom-0.5 -right-0.5" />
            </div>
            <div>
              <h1 className="text-lg font-mono font-bold tracking-wider text-foreground">
                FORGED OPERATOR
              </h1>
              <p className="text-[10px] font-mono text-muted-foreground tracking-[0.2em]">
                {role?.toUpperCase() || 'OPERATOR'} ACCESS
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-mono text-foreground">
                {profile?.full_name || user?.email}
              </p>
              <p className="text-xs font-mono text-muted-foreground">
                {user?.email}
              </p>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={signOut}
              className="font-mono text-xs"
            >
              <LogOut className="w-4 h-4 mr-2" />
              LOGOUT
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Status Bar */}
        <div className="flex items-center gap-4 mb-8 p-4 bg-card/50 border border-border/50 rounded-lg">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
            <span className="text-xs font-mono text-muted-foreground">SYSTEM ONLINE</span>
          </div>
          <div className="h-4 w-px bg-border" />
          <span className="text-xs font-mono text-muted-foreground">
            LAST LOGIN: {new Date().toLocaleString()}
          </span>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card className="bg-card/50 border-border/50">
            <CardHeader className="pb-2">
              <CardDescription className="font-mono text-xs flex items-center gap-2">
                <Target className="w-4 h-4 text-primary" />
                ACTIVE MISSIONS
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-mono font-bold text-primary">0</p>
            </CardContent>
          </Card>

          <Card className="bg-card/50 border-border/50">
            <CardHeader className="pb-2">
              <CardDescription className="font-mono text-xs flex items-center gap-2">
                <User className="w-4 h-4 text-accent" />
                TEAM MEMBERS
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-mono font-bold text-accent">1</p>
            </CardContent>
          </Card>

          <Card className="bg-card/50 border-border/50">
            <CardHeader className="pb-2">
              <CardDescription className="font-mono text-xs flex items-center gap-2">
                <Radio className="w-4 h-4 text-warning" />
                COMMS ACTIVE
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-mono font-bold text-warning">0</p>
            </CardContent>
          </Card>

          <Card className="bg-card/50 border-border/50">
            <CardHeader className="pb-2">
              <CardDescription className="font-mono text-xs flex items-center gap-2">
                <Map className="w-4 h-4 text-info" />
                ZONES SECURED
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-mono font-bold text-info">0</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="font-mono text-lg flex items-center gap-2">
                <Target className="w-5 h-5 text-primary" />
                MISSION BRIEFING
              </CardTitle>
              <CardDescription className="font-mono text-xs">
                Current operational objectives
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Crosshair className="w-12 h-12 text-muted-foreground/30 mb-4" />
                <p className="text-sm font-mono text-muted-foreground">
                  No active missions
                </p>
                <p className="text-xs font-mono text-muted-foreground/70 mt-1">
                  Missions will appear here when assigned
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="font-mono text-lg flex items-center gap-2">
                <User className="w-5 h-5 text-accent" />
                OPERATOR STATUS
              </CardTitle>
              <CardDescription className="font-mono text-xs">
                Your current profile information
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-border/30">
                <span className="text-xs font-mono text-muted-foreground">NAME</span>
                <span className="text-sm font-mono">{profile?.full_name || 'Not set'}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-border/30">
                <span className="text-xs font-mono text-muted-foreground">EMAIL</span>
                <span className="text-sm font-mono">{user?.email}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-border/30">
                <span className="text-xs font-mono text-muted-foreground">ROLE</span>
                <span className="text-sm font-mono text-primary">{role?.toUpperCase() || 'OPERATOR'}</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-xs font-mono text-muted-foreground">STATUS</span>
                <span className="text-sm font-mono text-primary flex items-center gap-2">
                  <span className="w-2 h-2 bg-primary rounded-full" />
                  ACTIVE
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
