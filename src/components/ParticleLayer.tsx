import { useEffect, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Snowflake } from 'lucide-react';
import { Particle, EffectType, ParticleSize, ParticleCount } from '../types';

interface ParticleLayerProps {
  effect: EffectType;
  triggerKey: number; // Incrementing key to trigger fresh intervals on repeat clicks
  sizeOption: ParticleSize;
  countOption: ParticleCount;
  onEffectEnd: () => void;
}

// Crisp, luxury color palette for formal-looking balloons
const BALLOON_COLORS = [
  '#f43f5e', // Rose petal crimson
  '#0ea5e9', // Sapphire sky blue
  '#10b981', // Forest emerald
  '#f59e0b', // Radiant amber gold
  '#8b5cf6', // Imperial royal violet
  '#14b8a6', // Deep sea teal
  '#ec4899', // Elegant magenta pink
];

export default function ParticleLayer({ 
  effect, 
  triggerKey, 
  sizeOption, 
  countOption, 
  onEffectEnd 
}: ParticleLayerProps) {
  const [particles, setParticles] = useState<Particle[]>([]);
  const spawningRef = useRef<boolean>(false);
  const activeTimerRef = useRef<NodeJS.Timeout | null>(null);
  const emitIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Safely remove a particle by ID when its flight concludes
  const removeParticle = useCallback((id: string) => {
    setParticles((prev) => prev.filter((p) => p.id !== id));
  }, []);

  // Cleanup helper
  const clearSpawning = useCallback(() => {
    spawningRef.current = false;
    if (activeTimerRef.current) clearTimeout(activeTimerRef.current);
    if (emitIntervalRef.current) clearInterval(emitIntervalRef.current);
  }, []);

  useEffect(() => {
    if (effect === 'none') {
      clearSpawning();
      setParticles([]);
      return;
    }

    // Set spawning active
    clearSpawning();
    spawningRef.current = true;

    // Calculate emit interval based on countOption ('low', 'medium', 'high')
    let emitRate = 120;
    if (effect === 'snowflakes') {
      if (countOption === 'low') emitRate = 300;
      else if (countOption === 'medium') emitRate = 110;
      else if (countOption === 'high') emitRate = 45;
    } else { // balloons
      if (countOption === 'low') emitRate = 400;
      else if (countOption === 'medium') emitRate = 160;
      else if (countOption === 'high') emitRate = 75;
    }

    emitIntervalRef.current = setInterval(() => {
      if (!spawningRef.current) return;

      const id = `${effect}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      
      // Determine size range based on sizeOption ('small', 'medium', 'large')
      let size = 24;
      if (effect === 'snowflakes') {
        if (sizeOption === 'small') {
          size = Math.random() * 6 + 10; // 10px to 16px
        } else if (sizeOption === 'medium') {
          size = Math.random() * 10 + 18; // 18px to 28px
        } else {
          size = Math.random() * 14 + 32; // 32px to 46px
        }
      } else { // balloons
        if (sizeOption === 'small') {
          size = Math.random() * 8 + 16; // 16px to 24px
        } else if (sizeOption === 'medium') {
          size = Math.random() * 12 + 28; // 28px to 40px
        } else {
          size = Math.random() * 18 + 48; // 48px to 66px
        }
      }

      const duration =
        effect === 'snowflakes'
          ? Math.random() * 3 + 4 // 4s to 7s fall
          : Math.random() * 3.5 + 4.5; // 4.5s to 8s rise

      const drift = Math.random() * 50 + 20; // 20px - 70px wiggle amplitude
      const rotation = Math.random() * 360;
      const color =
        effect === 'balloons'
          ? BALLOON_COLORS[Math.floor(Math.random() * BALLOON_COLORS.length)]
          : undefined;

      const newParticle: Particle = {
        id,
        x: Math.random() * 92 + 4, // 4vw to 96vw
        size,
        duration,
        drift,
        rotation,
        color,
        shapeIndex: Math.floor(Math.random() * 3), // Shape variant
      };

      setParticles((prev) => [...prev, newParticle]);
    }, emitRate);

    // Turn off spawning after exactly 5 seconds
    activeTimerRef.current = setTimeout(() => {
      spawningRef.current = false;
      if (emitIntervalRef.current) clearInterval(emitIntervalRef.current);
      onEffectEnd(); // Notifies the parent dashboard that the active 5s timer has concluded
    }, 5000);

    return () => {
      clearSpawning();
    };
  }, [effect, triggerKey, sizeOption, countOption, onEffectEnd, clearSpawning]);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
      <AnimatePresence mode="popLayout">
        {particles.map((particle) => {
          if (effect === 'snowflakes') {
            return (
              <motion.div
                key={particle.id}
                initial={{
                  y: '-10vh',
                  x: `${particle.x}vw`,
                  opacity: 0,
                  rotate: particle.rotation,
                  scale: 0.8,
                }}
                animate={{
                  y: '110vh',
                  x: [
                    `${particle.x}vw`,
                    `${particle.x - particle.drift / 15}vw`,
                    `${particle.x + particle.drift / 15}vw`,
                    `${particle.x}vw`,
                  ],
                  opacity: [0, 0.85, 0.85, 0],
                  rotate: particle.rotation + 360,
                  scale: 1,
                }}
                transition={{
                  y: { duration: particle.duration, ease: 'linear' },
                  x: { duration: particle.duration, ease: 'easeInOut', repeat: Infinity },
                  rotate: { duration: particle.duration * 1.5, ease: 'linear' },
                  opacity: { duration: particle.duration, times: [0, 0.15, 0.85, 1], ease: 'linear' },
                  scale: { duration: 0.3 },
                }}
                onAnimationComplete={() => removeParticle(particle.id)}
                className="absolute text-slate-100/90 drop-shadow-[0_0_8px_rgba(255,255,255,0.4)] flex items-center justify-center"
                style={{
                  width: particle.size,
                  height: particle.size,
                  left: 0,
                  top: 0,
                }}
              >
                <Snowflake
                  size={particle.size}
                  strokeWidth={1.5}
                  className="w-full h-full text-slate-100"
                />
              </motion.div>
            );
          } else if (effect === 'balloons') {
            return (
              <motion.div
                key={particle.id}
                initial={{
                  y: '110vh',
                  x: `${particle.x}vw`,
                  opacity: 0,
                  rotate: (particle.rotation % 20) - 10, // Slight realistic initial tilt
                }}
                animate={{
                  y: '-20vh',
                  x: [
                    `${particle.x}vw`,
                    `${particle.x + particle.drift / 12}vw`,
                    `${particle.x - particle.drift / 12}vw`,
                    `${particle.x}vw`,
                  ],
                  rotate: [
                    (particle.rotation % 20) - 10,
                    (particle.rotation % 20) + 12,
                    (particle.rotation % 20) - 12,
                    (particle.rotation % 20) - 10,
                  ],
                  opacity: [0, 0.95, 0.95, 0],
                }}
                transition={{
                  y: { duration: particle.duration, ease: 'easeOut' }, // realistic floating slow-down at top
                  x: { duration: particle.duration * 0.7, ease: 'easeInOut', repeat: Infinity, repeatType: 'reverse' },
                  rotate: { duration: particle.duration * 0.5, ease: 'easeInOut', repeat: Infinity, repeatType: 'reverse' },
                  opacity: { duration: particle.duration, times: [0, 0.08, 0.85, 1], ease: 'linear' },
                }}
                onAnimationComplete={() => removeParticle(particle.id)}
                className="absolute flex flex-col items-center justify-center"
                style={{
                  width: particle.size,
                  height: particle.size * 1.45,
                  left: 0,
                  top: 0,
                }}
              >
                <svg
                  width={particle.size}
                  height={particle.size * 1.45}
                  viewBox="0 0 24 35"
                  className="w-full h-full drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)]"
                  style={{ color: particle.color }}
                >
                  <defs>
                    <radialGradient id={`balloon-grad-${particle.id}`} cx="35%" cy="33%" r="55%">
                      <stop offset="0%" stopColor="#ffffff" stopOpacity={0.8} />
                      <stop offset="35%" stopColor="currentColor" stopOpacity={0.9} />
                      <stop offset="100%" stopColor="#000000" stopOpacity={0.4} />
                    </radialGradient>
                  </defs>
                  
                  {/* Floating string */}
                  <path
                    d="M12 24 C 10 28, 14 31, 12 34"
                    stroke="rgba(255,255,255,0.35)"
                    strokeWidth="1.2"
                    fill="transparent"
                  />
                  
                  {/* Knot tie at bottom */}
                  <path d="M11 22 L13 22 L12 24 Z" fill="currentColor" className="brightness-50" />
                  
                  {/* Balloon main glossy 3D body */}
                  <path
                    d="M12 2 C 6.48 2, 2 6.48, 2 12.5 C 2 16.5, 4.5 19.5, 8 21 C 9.5 21.6, 10.5 22, 12 22 C 13.5 22, 14.5 21.6, 16 21 C 19.5 19.5, 22 16.5, 22 12.5 C 22 6.48, 17.52 2, 12 2 Z"
                    fill={`url(#balloon-grad-${particle.id})`}
                  />
                </svg>
              </motion.div>
            );
          }
          return null;
        })}
      </AnimatePresence>
    </div>
  );
}
