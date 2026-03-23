import { cn } from '../../utils/styles';

interface AvatarProps {
  initials: string;
  color?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({ initials, color = '#3b82f6', size = 'md', className }) => {
  const sizes = {
    sm: 'w-6 h-6 text-[10px]',
    md: 'w-8 h-8 text-xs',
    lg: 'w-10 h-10 text-sm',
  };

  return (
    <div 
      className={cn(
        'flex items-center justify-center rounded-full font-semibold text-white uppercase shadow-sm',
        sizes[size],
        className
      )}
      style={{ backgroundColor: color }}
    >
      {initials.slice(0, 2)}
    </div>
  );
};
