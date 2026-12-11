import React, { useMemo } from 'react';

interface StarFieldProps {
  count?: number;
  className?: string;
}

// Stable pseudo-random value in [0, 1), keyed by star index and property salt.
// This keeps the decorative field consistent between prerendering and hydration.
function seededValue(index: number, salt: number): number {
  const value = Math.sin((index + 1) * 127.1 + salt * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

export const StarField: React.FC<StarFieldProps> = ({ count = 60, className = '' }) => {
  const stars = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      x: seededValue(i, 1) * 100,
      y: seededValue(i, 2) * 100,
      size: seededValue(i, 3) * 2 + 0.5,
      opacity: seededValue(i, 4) * 0.5 + 0.1,
      delay: seededValue(i, 5) * 5,
      duration: seededValue(i, 6) * 3 + 2,
    }));
  }, [count]);

  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      {stars.map((star) => (
        <div
          key={star.id}
          className="absolute rounded-full bg-white"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            opacity: star.opacity,
            animation: `twinkle ${star.duration}s ease-in-out ${star.delay}s infinite`,
          }}
        />
      ))}
    </div>
  );
};
