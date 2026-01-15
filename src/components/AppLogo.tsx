import foLogo from '@/assets/fo-logo.png';

interface AppLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeClasses = {
  sm: 'h-5',
  md: 'h-7',
  lg: 'h-8',
  xl: 'h-10',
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
