import React from 'react';
import { Sparkles } from 'lucide-react';

interface AdminLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  variant?: 'dark' | 'light';
}

export function AdminLogo({ size = 'md', showText = true, variant = 'dark' }: AdminLogoProps) {
  const isSm = size === 'sm';
  const isLg = size === 'lg';

  const iconContainerSize = isSm ? 32 : isLg ? 48 : 40;
  const iconSize = isSm ? 16 : isLg ? 24 : 20;
  const titleFontSize = isSm ? 14 : isLg ? 22 : 17;
  const subFontSize = isSm ? 8 : isLg ? 10 : 9;

  const textColor = variant === 'dark' ? '#FFFFFF' : '#1C2421';
  const subColor = variant === 'dark' ? 'rgba(255, 255, 255, 0.65)' : '#6B7280';
  const accentColor = variant === 'dark' ? '#A3B18A' : '#556B2F';

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      {/* Lotus & Sparkle Emblem */}
      <div
        style={{
          width: iconContainerSize,
          height: iconContainerSize,
          borderRadius: iconContainerSize / 2,
          backgroundColor: '#556B2F',
          border: '2px solid #E5DEC9',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#FFFFFF',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
          flexShrink: 0,
        }}>
        <Sparkles size={iconSize} />
      </div>

      {/* Typography */}
      {showText && (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: titleFontSize, fontWeight: 800, letterSpacing: '1.2px', color: textColor, lineHeight: 1.1 }}>
            ASTRA<span style={{ color: accentColor }}>YOGA</span>
          </div>
          <div style={{ fontSize: subFontSize, fontWeight: 800, letterSpacing: '1.5px', color: subColor, marginTop: 2 }}>
            SUPER ADMIN SHALA OS
          </div>
        </div>
      )}
    </div>
  );
}
