import React from 'react';

interface CleoLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export const CleoLogo: React.FC<CleoLogoProps> = ({ size = 'md', className = '' }) => {
  const sizes = {
    sm: 'text-xl',
    md: 'text-2xl',
    lg: 'text-4xl',
    xl: 'text-5xl',
  };

  return (
    <span
      className={`font-display font-extrabold tracking-[-0.04em] lowercase select-none inline-flex items-baseline ${sizes[size]} ${className}`}
    >
      cleo<span className="inline-block">.</span>
    </span>
  );
};
