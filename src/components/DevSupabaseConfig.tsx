import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { AlertTriangle, Settings, Trash2 } from 'lucide-react';

const DEV_SUPABASE_URL_KEY = 'DEV_SUPABASE_URL';
const DEV_SUPABASE_ANON_KEY_KEY = 'DEV_SUPABASE_ANON_KEY';

export function getDevSupabaseConfig() {
  if (typeof window === 'undefined') return { url: '', anonKey: '' };
  return {
    url: localStorage.getItem(DEV_SUPABASE_URL_KEY) || '',
    anonKey: localStorage.getItem(DEV_SUPABASE_ANON_KEY_KEY) || '',
  };
}

export function setDevSupabaseConfig(url: string, anonKey: string) {
  localStorage.setItem(DEV_SUPABASE_URL_KEY, url);
  localStorage.setItem(DEV_SUPABASE_ANON_KEY_KEY, anonKey);
}

export function clearDevSupabaseConfig() {
  localStorage.removeItem(DEV_SUPABASE_URL_KEY);
  localStorage.removeItem(DEV_SUPABASE_ANON_KEY_KEY);
}

export function hasDevSupabaseConfig() {
  const { url, anonKey } = getDevSupabaseConfig();
  return Boolean(url && anonKey);
}

export default function DevSupabaseConfig() {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState(getDevSupabaseConfig().url);
  const [anonKey, setAnonKey] = useState(getDevSupabaseConfig().anonKey);
  const hasConfig = hasDevSupabaseConfig();

  const handleSave = () => {
    setDevSupabaseConfig(url.trim(), anonKey.trim());
    setOpen(false);
    // Reload to reinitialize Supabase client
    window.location.reload();
  };

  const handleClear = () => {
    clearDevSupabaseConfig();
    setUrl('');
    setAnonKey('');
    window.location.reload();
  };

  return (
    <div className="fixed bottom-20 left-4 right-4 z-50 bg-yellow-950/90 backdrop-blur-sm border border-yellow-600/50 rounded-lg p-3 font-mono text-xs">
      <div className="flex items-center gap-2 text-yellow-500 mb-2">
        <AlertTriangle className="w-4 h-4" />
        <span className="font-bold">DEV ONLY - NOT FOR PRODUCTION</span>
      </div>
      
      <div className="flex items-center justify-between gap-2">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" className="text-xs border-yellow-600/50 text-yellow-500 hover:bg-yellow-950">
              <Settings className="w-3 h-3 mr-1" />
              Configure Supabase (DEV)
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-yellow-500">
                <AlertTriangle className="w-5 h-5" />
                DEV Supabase Configuration
              </DialogTitle>
              <DialogDescription className="text-yellow-600">
                ⚠️ DEV ONLY - These values are stored in localStorage and should NEVER be used in production.
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="dev-url" className="text-sm">Supabase URL</Label>
                <Input
                  id="dev-url"
                  type="url"
                  placeholder="https://your-project.supabase.co"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="font-mono text-sm"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="dev-anon-key" className="text-sm">Supabase Anon Key</Label>
                <Input
                  id="dev-anon-key"
                  type="password"
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                  value={anonKey}
                  onChange={(e) => setAnonKey(e.target.value)}
                  className="font-mono text-sm"
                />
              </div>
            </div>
            
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleSave}
                disabled={!url.trim() || !anonKey.trim()}
                className="bg-yellow-600 hover:bg-yellow-700 text-black"
              >
                Save & Reload
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {hasConfig && (
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleClear}
            className="text-xs border-red-600/50 text-red-500 hover:bg-red-950"
          >
            <Trash2 className="w-3 h-3 mr-1" />
            Clear DEV Config
          </Button>
        )}
      </div>
      
      {hasConfig && (
        <p className="mt-2 text-green-500 text-xs">
          ✓ Using localStorage config
        </p>
      )}
    </div>
  );
}
