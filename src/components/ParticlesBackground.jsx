import { motion } from "framer-motion";
import { useState, useEffect } from "react";

function ParticlesBackground() {
  const [particles, setParticles] = useState([]);

  // PLATFORM FIX: Generate particles ONLY after the component mounts on the client.
  // This prevents the "not working" bug caused by server/client mismatches.
  useEffect(() => {
    const generated = Array.from({ length: 15 }).map((_, i) => ({
      id: i,
      size: Math.random() * 6 + 4,
      left: Math.random() * 100,
      duration: Math.random() * 10 + 15,
      delay: Math.random() * 5,
      xOffset: Math.random() * 40 - 20,
    }));
    setParticles(generated);
  }, []);

  // Return null during the first render to avoid layout shifts
  if (particles.length === 0) return null;

  return (
    <div 
      className="absolute inset-0 overflow-hidden pointer-events-none select-none"
      style={{ zIndex: 0 }} // Explicitly setting Z-index to 0
    >
      {particles.map((p) => (
        <motion.span
          key={p.id}
          initial={{ y: "110dvh", opacity: 0 }}
          animate={{
            y: "-15dvh",
            opacity: [0, 0.5, 0],
            x: [0, p.xOffset, -p.xOffset, 0],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            delay: p.delay,
            ease: "linear",
          }}
          style={{
            position: 'absolute',
            left: `${p.left}%`,
            width: p.size,
            height: p.size,
            transform: "translateZ(0)", // Forces GPU rendering
          }}
          className="rounded-full bg-gradient-to-tr from-cyan-400/60 to-teal-400/60 blur-[6px] will-change-transform"
        />
      ))}
    </div>
  );
}

export default ParticlesBackground;