import foLogo from '@/assets/fo-logo.png';

interface AppLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeClasses = {
  sm: 'w-6 h-6',
  md: 'w-8 h-8',
  lg: 'w-10 h-10',
  xl: 'w-12 h-12',
};

export default function AppLogo({ size = 'md', className = '' }: AppLogoProps) {
  return (
    <img 
      src={foLogo} 
      alt="Forged Operator" 
      className={`${sizeClasses[size]} ${className}`}
    />
  );
}
