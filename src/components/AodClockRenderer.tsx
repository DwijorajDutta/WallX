import React, { useEffect, useState } from 'react';
import { AodConfig, InkColorId } from '../types/wallx';

interface AodClockRendererProps {
  config: AodConfig;
  compact?: boolean;
  fullscreen?: boolean;
}

const INK_COLOR_MAP: Record<InkColorId, { primary: string; secondary: string; accent: string }> = {
  white: {
    primary: '#FFFFFF',
    secondary: 'rgba(255, 255, 255, 0.68)',
    accent: '#F2B705',
  },
  champagne: {
    primary: '#F3E5C8',
    secondary: 'rgba(243, 229, 200, 0.72)',
    accent: '#E2A84B',
  },
  amber: {
    primary: '#F2B705',
    secondary: 'rgba(242, 183, 5, 0.74)',
    accent: '#FFFFFF',
  },
  ice: {
    primary: '#DCE8F5',
    secondary: 'rgba(220, 232, 245, 0.7)',
    accent: '#7EB6FF',
  },
  graphite: {
    primary: '#18181B',
    secondary: 'rgba(24, 24, 27, 0.72)',
    accent: '#B45309',
  },
};

export const AodClockRenderer: React.FC<AodClockRendererProps> = ({
  config,
  compact = false,
  fullscreen = false,
}) => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const intervalMs = config.clockMode === 'analog' || config.showSeconds ? 50 : 1000;
    const timer = window.setInterval(() => setNow(new Date()), intervalMs);
    return () => window.clearInterval(timer);
  }, [config.clockMode, config.showSeconds]);

  const ink = INK_COLOR_MAP[config.inkColor];

  const hoursRaw = now.getHours();
  const hours = config.use24Hour ? hoursRaw : hoursRaw % 12 || 12;
  const hh = String(hours).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  const ampm = hoursRaw >= 12 ? 'PM' : 'AM';

  // UTC reference time for Dual Timezone clock option
  const utcHH = String(now.getUTCHours()).padStart(2, '0');
  const utcMM = String(now.getUTCMinutes()).padStart(2, '0');

  const dayName = now.toLocaleDateString('en-US', { weekday: 'long' });
  const dateLabel = now.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  // Smooth analog angles
  const ms = now.getMilliseconds();
  const secVal = now.getSeconds() + ms / 1000;
  const minVal = now.getMinutes() + secVal / 60;
  const hrVal = (now.getHours() % 12) + minVal / 60;
  const secDeg = secVal * 6;
  const minDeg = minVal * 6;
  const hrDeg = hrVal * 30;

  // Liquid Glass computed styles
  const isCardOrDial = config.glassFrame === 'liquid_card' || config.glassFrame === 'crystal_dial';
  const opacityFrac = config.glassOpacity / 100;
  const sheenFrac = config.glassSheen / 100;

  const glassSurfaceStyle: React.CSSProperties = isCardOrDial
    ? {
        background:
          config.glassTint === 'crystal'
            ? `linear-gradient(145deg, rgba(255,255,255,${(opacityFrac * 0.28 + 0.02).toFixed(
                3
              )}) 0%, rgba(255,255,255,${(opacityFrac * 0.1).toFixed(3)}) 100%)`
            : `linear-gradient(145deg, rgba(16,18,24,${(opacityFrac * 0.72 + 0.08).toFixed(
                3
              )}) 0%, rgba(8,9,12,${(opacityFrac * 0.85 + 0.1).toFixed(3)}) 100%)`,
        backdropFilter: `blur(${config.glassBlur}px) saturate(165%)`,
        WebkitBackdropFilter: `blur(${config.glassBlur}px) saturate(165%)`,
        border: `1px solid rgba(255, 255, 255, ${(0.08 + sheenFrac * 0.34).toFixed(3)})`,
        boxShadow: `
          0 24px 60px rgba(0, 0, 0, ${(0.25 + opacityFrac * 0.3).toFixed(2)}),
          inset 0 1px 0 rgba(255, 255, 255, ${(sheenFrac * 0.55).toFixed(3)}),
          inset 0 -1px 0 rgba(255, 255, 255, ${(sheenFrac * 0.12).toFixed(3)})
        `,
      }
    : {};

  const scaleFactor = compact ? 0.68 : fullscreen ? config.clockScale * 1.15 : config.clockScale;

  const containerPadding =
    config.glassFrame === 'frameless' || config.glassFrame === 'full_veil'
      ? 'p-4'
      : config.glassFrame === 'crystal_dial'
      ? config.clockMode === 'analog'
        ? 'p-6 sm:p-8 rounded-full'
        : 'px-8 py-6 sm:px-10 sm:py-8 rounded-[36px]'
      : 'px-7 py-6 sm:px-10 sm:py-8 rounded-3xl';

  const renderDigitalClock = () => {
    switch (config.digitalStyle) {
      case 'editorial_stack':
        return (
          <div className="flex flex-col items-center select-none text-center">
            <div
              className="font-display font-bold leading-[0.86] tracking-[-0.04em] tabular-nums"
              style={{
                fontSize: compact ? '3.4rem' : 'clamp(3.6rem, 7vw, 6.2rem)',
                color: ink.primary,
              }}
            >
              {hh}
            </div>
            <div
              className="font-display font-light leading-[0.88] tracking-[-0.04em] tabular-nums"
              style={{
                fontSize: compact ? '3.4rem' : 'clamp(3.6rem, 7vw, 6.2rem)',
                color: ink.secondary,
              }}
            >
              {mm}
            </div>
            {(config.showSeconds || !config.use24Hour) && (
              <div
                className="mt-2 font-mono-tabular text-xs sm:text-sm tracking-[0.2em]"
                style={{ color: ink.accent }}
              >
                {config.showSeconds ? `${ss} SEC` : ''}
                {config.showSeconds && !config.use24Hour ? ' · ' : ''}
                {!config.use24Hour ? ampm : ''}
              </div>
            )}
          </div>
        );

      case 'chrono_split':
        return (
          <div className="flex flex-col items-center select-none text-center">
            <div className="flex items-baseline gap-1.5 sm:gap-2.5">
              <span
                className="font-display font-semibold tracking-tight tabular-nums leading-none"
                style={{
                  fontSize: compact ? '3rem' : 'clamp(3.2rem, 6.5vw, 5.5rem)',
                  color: ink.primary,
                }}
              >
                {hh}
              </span>
              <span
                className="font-display font-light leading-none"
                style={{
                  fontSize: compact ? '2.6rem' : 'clamp(2.8rem, 5.5vw, 4.6rem)',
                  color: ink.accent,
                }}
              >
                :
              </span>
              <span
                className="font-display font-semibold tracking-tight tabular-nums leading-none"
                style={{
                  fontSize: compact ? '3rem' : 'clamp(3.2rem, 6.5vw, 5.5rem)',
                  color: ink.primary,
                }}
              >
                {mm}
              </span>
              {config.showSeconds && (
                <span
                  className="font-mono-tabular font-medium ml-1 self-end pb-1"
                  style={{
                    fontSize: compact ? '0.95rem' : 'clamp(1rem, 2vw, 1.5rem)',
                    color: ink.secondary,
                  }}
                >
                  {ss}
                </span>
              )}
            </div>
            <div className="w-40 sm:w-52 h-[2px] bg-white/15 rounded-full overflow-hidden mt-3">
              <div
                className="h-full transition-all duration-150"
                style={{
                  width: `${((now.getSeconds() + 1) / 60) * 100}%`,
                  backgroundColor: ink.accent,
                }}
              />
            </div>
            {!config.use24Hour && (
              <span
                className="mt-2 font-mono-tabular text-[11px] tracking-[0.22em]"
                style={{ color: ink.secondary }}
              >
                {ampm}
              </span>
            )}
          </div>
        );

      case 'outline_hollow':
        return (
          <div className="flex flex-col items-center select-none text-center">
            <div
              className="font-display font-bold leading-none tracking-[-0.03em] tabular-nums"
              style={{
                fontSize: compact ? '3.2rem' : 'clamp(3.4rem, 7vw, 6rem)',
                color: 'transparent',
                WebkitTextStroke: `2px ${ink.primary}`,
              }}
            >
              {hh}:{mm}
            </div>
            {(config.showSeconds || !config.use24Hour) && (
              <div
                className="mt-2 font-mono-tabular text-xs tracking-[0.2em]"
                style={{ color: ink.secondary }}
              >
                {config.showSeconds ? ss : ''}
                {config.showSeconds && !config.use24Hour ? ' · ' : ''}
                {!config.use24Hour ? ampm : ''}
              </div>
            )}
          </div>
        );

      case 'matrix_mono':
        return (
          <div className="flex flex-col items-center select-none text-center">
            <div
              className="font-mono-tabular font-medium tracking-[-0.04em] leading-none"
              style={{
                fontSize: compact ? '2.4rem' : 'clamp(2.6rem, 5.2vw, 4.4rem)',
                color: ink.primary,
              }}
            >
              {hh}:{mm}
              {config.showSeconds && (
                <span style={{ color: ink.accent }} className="ml-1">
                  :{ss}
                </span>
              )}
            </div>
            {!config.use24Hour && (
              <span
                className="mt-2 font-mono-tabular text-xs tracking-[0.24em]"
                style={{ color: ink.secondary }}
              >
                {ampm}
              </span>
            )}
          </div>
        );

      case 'minimal_horizon':
        return (
          <div className="flex items-center gap-4 select-none">
            <span
              className="font-display font-light tracking-[-0.03em] tabular-nums leading-none"
              style={{
                fontSize: compact ? '2.9rem' : 'clamp(3.2rem, 6.4vw, 5.4rem)',
                color: ink.primary,
              }}
            >
              {hh}
            </span>
            <span
              className="w-[1.5px] h-10 sm:h-14 rounded-full"
              style={{ backgroundColor: ink.accent }}
            />
            <span
              className="font-display font-light tracking-[-0.03em] tabular-nums leading-none"
              style={{
                fontSize: compact ? '2.9rem' : 'clamp(3.2rem, 6.4vw, 5.4rem)',
                color: ink.secondary,
              }}
            >
              {mm}
            </span>
            {(config.showSeconds || !config.use24Hour) && (
              <div
                className="flex flex-col text-left font-mono-tabular text-[11px] leading-tight ml-1"
                style={{ color: ink.secondary }}
              >
                {config.showSeconds && <span>{ss}</span>}
                {!config.use24Hour && <span>{ampm}</span>}
              </div>
            )}
          </div>
        );

      case 'dual_timezone':
        return (
          <div className="flex flex-col items-center select-none text-center">
            <div
              className="font-display font-semibold tracking-tight tabular-nums leading-none"
              style={{
                fontSize: compact ? '2.9rem' : 'clamp(3.1rem, 6.2vw, 5.2rem)',
                color: ink.primary,
              }}
            >
              {hh}:{mm}
              {config.showSeconds && (
                <span
                  className="font-mono-tabular text-lg sm:text-2xl ml-2 font-normal"
                  style={{ color: ink.accent }}
                >
                  {ss}
                </span>
              )}
            </div>
            <div
              className="mt-2.5 font-mono-tabular text-[11px] sm:text-xs tracking-[0.16em]"
              style={{ color: ink.secondary }}
            >
              <span>LOCAL {!config.use24Hour ? ampm : '24H'}</span>
              <span aria-hidden="true"> · </span>
              <span style={{ color: ink.accent }}>
                UTC {utcHH}:{utcMM}
              </span>
            </div>
          </div>
        );

      case 'vertical_pillar':
        return (
          <div className="flex flex-col items-center select-none text-center gap-1.5">
            <span
              className="font-display font-semibold tracking-tight tabular-nums leading-none"
              style={{
                fontSize: compact ? '2.5rem' : 'clamp(2.8rem, 5.5vw, 4.5rem)',
                color: ink.primary,
              }}
            >
              {hh}
            </span>
            <span
              className="w-8 h-[1px]"
              style={{ backgroundColor: ink.accent }}
              aria-hidden="true"
            />
            <span
              className="font-display font-medium tracking-tight tabular-nums leading-none"
              style={{
                fontSize: compact ? '2.5rem' : 'clamp(2.8rem, 5.5vw, 4.5rem)',
                color: ink.secondary,
              }}
            >
              {mm}
            </span>
            {config.showSeconds && (
              <>
                <span
                  className="w-6 h-[1px]"
                  style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}
                  aria-hidden="true"
                />
                <span
                  className="font-mono-tabular text-base sm:text-xl leading-none"
                  style={{ color: ink.accent }}
                >
                  {ss}
                </span>
              </>
            )}
            {!config.use24Hour && (
              <span
                className="mt-1 font-mono-tabular text-[11px] tracking-[0.22em]"
                style={{ color: ink.secondary }}
              >
                {ampm}
              </span>
            )}
          </div>
        );

      case 'typography_bold':
        return (
          <div className="flex items-start gap-2.5 select-none">
            <span
              className="font-display font-bold tracking-[-0.05em] tabular-nums leading-[0.84]"
              style={{
                fontSize: compact ? '3.6rem' : 'clamp(4rem, 8.2vw, 7rem)',
                color: ink.primary,
              }}
            >
              {hh}
            </span>
            <div className="flex flex-col items-start justify-between pt-0.5 leading-none">
              <span
                className="font-display font-light tracking-[-0.03em] tabular-nums"
                style={{
                  fontSize: compact ? '1.85rem' : 'clamp(2rem, 4.2vw, 3.4rem)',
                  color: ink.accent,
                }}
              >
                {mm}
              </span>
              <span
                className="font-mono-tabular text-xs sm:text-sm tracking-[0.14em] mt-1.5"
                style={{ color: ink.secondary }}
              >
                {config.showSeconds ? `${ss}s` : ''}
                {config.showSeconds && !config.use24Hour ? ' ' : ''}
                {!config.use24Hour ? ampm : ''}
              </span>
            </div>
          </div>
        );
    }
  };

  const renderAnalogClock = () => {
    const dialSize = compact ? 156 : 230;

    return (
      <svg
        width={dialSize}
        height={dialSize}
        viewBox="0 0 240 240"
        className="overflow-visible select-none"
        role="img"
        aria-label={`Analog clock showing ${hh}:${mm}`}
      >
        {config.analogStyle === 'swiss_bauhaus' && (
          <>
            <circle
              cx="120"
              cy="120"
              r="112"
              fill="none"
              stroke={ink.secondary}
              strokeOpacity="0.35"
              strokeWidth="1.5"
            />
            {Array.from({ length: 12 }).map((_, i) => {
              const isQuarter = i % 3 === 0;
              return (
                <line
                  key={i}
                  x1="120"
                  y1={isQuarter ? '16' : '20'}
                  x2="120"
                  y2={isQuarter ? '34' : '30'}
                  stroke={isQuarter ? ink.primary : ink.secondary}
                  strokeWidth={isQuarter ? '3.5' : '2'}
                  strokeLinecap="round"
                  transform={`rotate(${i * 30} 120 120)`}
                />
              );
            })}
          </>
        )}

        {config.analogStyle === 'observatory_minimal' && (
          <>
            <circle
              cx="120"
              cy="120"
              r="110"
              fill="none"
              stroke={ink.secondary}
              strokeOpacity="0.24"
              strokeWidth="1"
            />
            <circle
              cx="120"
              cy="120"
              r="76"
              fill="none"
              stroke={ink.secondary}
              strokeOpacity="0.14"
              strokeWidth="1"
              strokeDasharray="2 6"
            />
            {[0, 90, 180, 270].map((deg) => (
              <circle
                key={deg}
                cx="120"
                cy="20"
                r="2.5"
                fill={ink.accent}
                transform={`rotate(${deg} 120 120)`}
              />
            ))}
          </>
        )}

        {config.analogStyle === 'brutalist_dial' && (
          <>
            <circle
              cx="120"
              cy="120"
              r="112"
              fill="none"
              stroke={ink.primary}
              strokeOpacity="0.22"
              strokeWidth="2"
            />
            {Array.from({ length: 12 }).map((_, i) => {
              if (i % 3 === 0) return null;
              return (
                <line
                  key={i}
                  x1="120"
                  y1="16"
                  x2="120"
                  y2="24"
                  stroke={ink.secondary}
                  strokeWidth="1.5"
                  transform={`rotate(${i * 30} 120 120)`}
                />
              );
            })}
            <text
              x="120"
              y="33"
              textAnchor="middle"
              fill={ink.primary}
              fontSize="20"
              fontWeight="700"
              fontFamily="Outfit, sans-serif"
            >
              12
            </text>
            <text
              x="208"
              y="127"
              textAnchor="middle"
              fill={ink.primary}
              fontSize="20"
              fontWeight="700"
              fontFamily="Outfit, sans-serif"
            >
              3
            </text>
            <text
              x="120"
              y="221"
              textAnchor="middle"
              fill={ink.primary}
              fontSize="20"
              fontWeight="700"
              fontFamily="Outfit, sans-serif"
            >
              6
            </text>
            <text
              x="32"
              y="127"
              textAnchor="middle"
              fill={ink.primary}
              fontSize="20"
              fontWeight="700"
              fontFamily="Outfit, sans-serif"
            >
              9
            </text>
          </>
        )}

        {config.analogStyle === 'solar_horizon' && (
          <>
            {Array.from({ length: 60 }).map((_, i) => {
              const isHour = i % 5 === 0;
              return (
                <line
                  key={i}
                  x1="120"
                  y1={isHour ? '12' : '15'}
                  x2="120"
                  y2={isHour ? '24' : '21'}
                  stroke={isHour ? ink.primary : ink.secondary}
                  strokeOpacity={isHour ? 0.9 : 0.35}
                  strokeWidth={isHour ? '2' : '1'}
                  transform={`rotate(${i * 6} 120 120)`}
                />
              );
            })}
            <circle
              cx="120"
              cy="120"
              r="90"
              fill="none"
              stroke={ink.accent}
              strokeOpacity="0.28"
              strokeWidth="1"
            />
          </>
        )}

        {config.analogStyle === 'regulator_split' && (
          <>
            <circle
              cx="120"
              cy="120"
              r="112"
              fill="none"
              stroke={ink.secondary}
              strokeOpacity="0.3"
              strokeWidth="1.5"
            />
            {/* Upper hour sub-dial */}
            <circle
              cx="120"
              cy="76"
              r="28"
              fill="none"
              stroke={ink.secondary}
              strokeOpacity="0.35"
              strokeWidth="1.2"
            />
            {[0, 90, 180, 270].map((d) => (
              <line
                key={d}
                x1="120"
                y1="50"
                x2="120"
                y2="55"
                stroke={ink.primary}
                strokeWidth="1.5"
                transform={`rotate(${d} 120 76)`}
              />
            ))}
            <line
              x1="120"
              y1="78"
              x2="120"
              y2="56"
              stroke={ink.accent}
              strokeWidth="2.8"
              strokeLinecap="round"
              transform={`rotate(${hrDeg} 120 76)`}
            />
            <circle cx="120" cy="76" r="2.8" fill={ink.primary} />

            {/* Lower seconds sub-dial */}
            <circle
              cx="120"
              cy="166"
              r="26"
              fill="none"
              stroke={ink.secondary}
              strokeOpacity="0.35"
              strokeWidth="1.2"
            />
            {config.showSeconds && (
              <line
                x1="120"
                y1="170"
                x2="120"
                y2="145"
                stroke={ink.accent}
                strokeWidth="1.6"
                strokeLinecap="round"
                transform={`rotate(${secDeg} 120 166)`}
              />
            )}
            <circle cx="120" cy="166" r="2.2" fill={ink.accent} />

            {/* Perimeter minute track */}
            {Array.from({ length: 12 }).map((_, i) => (
              <line
                key={i}
                x1="120"
                y1="14"
                x2="120"
                y2="24"
                stroke={ink.primary}
                strokeOpacity="0.7"
                strokeWidth="2"
                transform={`rotate(${i * 30} 120 120)`}
              />
            ))}
          </>
        )}

        {config.analogStyle === 'skeleton_compass' && (
          <>
            <circle
              cx="120"
              cy="120"
              r="112"
              fill="none"
              stroke={ink.primary}
              strokeOpacity="0.32"
              strokeWidth="1.5"
            />
            <circle
              cx="120"
              cy="120"
              r="92"
              fill="none"
              stroke={ink.accent}
              strokeOpacity="0.3"
              strokeWidth="1"
            />
            <circle
              cx="120"
              cy="120"
              r="42"
              fill="none"
              stroke={ink.secondary}
              strokeOpacity="0.22"
              strokeWidth="1"
            />
            {[0, 90, 180, 270].map((d, idx) => {
              const labels = ['N', 'E', 'S', 'W'];
              const rad = ((d - 90) * Math.PI) / 180;
              const tx = 120 + Math.cos(rad) * 102;
              const ty = 120 + Math.sin(rad) * 102 + 4;
              return (
                <text
                  key={d}
                  x={tx}
                  y={ty}
                  textAnchor="middle"
                  fill={idx === 0 ? ink.accent : ink.primary}
                  fontSize="11"
                  fontWeight="600"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {labels[idx]}
                </text>
              );
            })}
            {/* Crossed skeleton bridges */}
            <line
              x1="48"
              y1="120"
              x2="192"
              y2="120"
              stroke={ink.secondary}
              strokeOpacity="0.16"
              strokeWidth="1"
            />
            <line
              x1="120"
              y1="48"
              x2="120"
              y2="192"
              stroke={ink.secondary}
              strokeOpacity="0.16"
              strokeWidth="1"
            />
          </>
        )}

        {config.analogStyle === 'sunburst_chronograph' && (
          <>
            {Array.from({ length: 24 }).map((_, i) => (
              <line
                key={i}
                x1="120"
                y1="26"
                x2="120"
                y2="92"
                stroke={ink.secondary}
                strokeOpacity={i % 2 === 0 ? '0.16' : '0.07'}
                strokeWidth="1"
                transform={`rotate(${i * 15} 120 120)`}
              />
            ))}
            <circle
              cx="120"
              cy="120"
              r="112"
              fill="none"
              stroke={ink.accent}
              strokeOpacity="0.38"
              strokeWidth="1.5"
            />
            {Array.from({ length: 12 }).map((_, i) => {
              const angle = ((i * 30 - 90) * Math.PI) / 180;
              const label = i === 0 ? '60' : String(i * 5).padStart(2, '0');
              const tx = 120 + Math.cos(angle) * 98;
              const ty = 120 + Math.sin(angle) * 98 + 4;
              return (
                <text
                  key={i}
                  x={tx}
                  y={ty}
                  textAnchor="middle"
                  fill={i % 3 === 0 ? ink.accent : ink.secondary}
                  fontSize="10"
                  fontWeight="600"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {label}
                </text>
              );
            })}
          </>
        )}

        {/* Standard Central Hands (omitted for regulator_split hour since it has its own sub-dial) */}
        {config.analogStyle !== 'regulator_split' && (
          <line
            x1="120"
            y1="128"
            x2="120"
            y2="64"
            stroke={ink.primary}
            strokeWidth={config.analogStyle === 'brutalist_dial' ? '6' : '4.5'}
            strokeLinecap="round"
            transform={`rotate(${hrDeg} 120 120)`}
          />
        )}

        {/* Minute Hand */}
        <line
          x1="120"
          y1="132"
          x2="120"
          y2="38"
          stroke={ink.primary}
          strokeWidth={config.analogStyle === 'brutalist_dial' ? '4' : '3'}
          strokeLinecap="round"
          transform={`rotate(${minDeg} 120 120)`}
        />

        {/* Sweep Second Hand */}
        {config.showSeconds && config.analogStyle !== 'regulator_split' && (
          <g transform={`rotate(${secDeg} 120 120)`}>
            <line
              x1="120"
              y1="142"
              x2="120"
              y2="28"
              stroke={ink.accent}
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <circle cx="120" cy="142" r="2.8" fill={ink.accent} />
          </g>
        )}

        {/* Center Pinion */}
        <circle cx="120" cy="120" r="5" fill={ink.primary} />
        <circle cx="120" cy="120" r="2" fill={ink.accent} />
      </svg>
    );
  };

  return (
    <div
      className="relative flex flex-col items-center justify-center transition-transform duration-300"
      style={{ transform: `scale(${scaleFactor})` }}
    >
      <div
        className={`relative overflow-hidden transition-all duration-200 flex flex-col items-center ${containerPadding}`}
        style={glassSurfaceStyle}
      >
        {isCardOrDial && sheenFrac > 0 && (
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: `linear-gradient(125deg, rgba(255,255,255,${(sheenFrac * 0.22).toFixed(
                3
              )}) 0%, rgba(255,255,255,0) 42%, rgba(255,255,255,${(sheenFrac * 0.08).toFixed(
                3
              )}) 100%)`,
            }}
          />
        )}

        <div className="relative z-10 flex flex-col items-center">
          {config.clockMode === 'digital' ? renderDigitalClock() : renderAnalogClock()}

          {config.showDate && (
            <div
              className="mt-4 text-xs sm:text-sm font-medium tracking-[0.04em] whitespace-nowrap"
              style={{ color: ink.secondary }}
            >
              <span>{dayName}</span>
              <span aria-hidden="true"> · </span>
              <span>{dateLabel}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
