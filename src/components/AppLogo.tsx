import foLogo from '@/assets/fo-logo.png';

interface AppLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  glow?: boolean;
}

const sizeClasses = {
  sm: 'h-5',
  md: 'h-7',
  lg: 'h-8',
  xl: 'h-10',
};

export default function AppLogo({ size = 'md', className = '', glow = true }: AppLogoProps) {
  return (
    <img 
      src={foLogo} 
      alt="Forged Operator" 
      className={`${sizeClasses[size]} ${glow ? 'drop-shadow-[0_0_8px_hsl(var(--primary)/0.6)] hover:drop-shadow-[0_0_12px_hsl(var(--primary)/0.8)] transition-all duration-300' : ''} ${className}`}
    />
  );
}
