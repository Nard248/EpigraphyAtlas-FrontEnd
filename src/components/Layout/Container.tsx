import type { ReactNode } from 'react';

interface ContainerProps {
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
  className?: string;
  as?: 'div' | 'section' | 'article';
}

export function Container({
  children,
  size = 'xl',
  className = '',
  as: Component = 'div',
}: ContainerProps) {
  const sizeClasses: Record<string, string> = {
    sm: 'max-w-640',
    md: 'max-w-768',
    lg: 'max-w-1024',
    xl: 'max-w-1280',
    '2xl': 'max-w-1536',
    full: 'max-w-full',
  };

  const style: React.CSSProperties = {
    maxWidth: size === 'sm' ? '640px' :
              size === 'md' ? '768px' :
              size === 'lg' ? '1024px' :
              size === 'xl' ? '1280px' :
              size === '2xl' ? '1536px' : '100%',
    marginLeft: 'auto',
    marginRight: 'auto',
    width: '100%',
    // Side padding lives in the .container CSS rule (globals.css) so it can
    // shrink on small phones.
  };

  return (
    <Component className={`container ${sizeClasses[size]} ${className}`} style={style}>
      {children}
    </Component>
  );
}

export default Container;
