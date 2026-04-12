import { useEffect, useState } from "react";
import { motion, useSpring, AnimatePresence } from "framer-motion";

function CustomCursor() {
  const [isHovering, setIsHovering] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // PREMIUM PHYSICS: Low mass and high stiffness for the lead dot
  const dotX = useSpring(0, { stiffness: 800, damping: 50, mass: 0.2 });
  const dotY = useSpring(0, { stiffness: 800, damping: 50, mass: 0.2 });

  // PREMIUM PHYSICS: Higher damping for the halo to create a "liquid" trailing effect
  const haloX = useSpring(0, { stiffness: 200, damping: 30, mass: 0.8 });
  const haloY = useSpring(0, { stiffness: 200, damping: 30, mass: 0.8 });

  useEffect(() => {
    const checkPlatform = () => {
      setIsMobile(window.matchMedia("(pointer: coarse)").matches);
    };

    const handleMouseMove = (e) => {
      if (!isVisible) setIsVisible(true);
      dotX.set(e.clientX);
      dotY.set(e.clientY);
      haloX.set(e.clientX);
      haloY.set(e.clientY);
    };

    const handleMouseOver = (e) => {
      const target = e.target.closest("button, a, input, [role='button'], .clickable");
      setIsHovering(!!target);
    };

    const handleMouseDown = () => setIsClicking(true);
    const handleMouseUp = () => setIsClicking(false);
    const handleMouseLeave = () => setIsVisible(false);

    checkPlatform();
    document.body.classList.add("cursor-ready");
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mouseup", handleMouseUp);
    window.addEventListener("mouseover", handleMouseOver);
    window.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      document.body.classList.remove("cursor-ready");
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
      window.removeEventListener("mouseover", handleMouseOver);
      window.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [dotX, dotY, haloX, haloY, isVisible]);

  if (isMobile) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[9999] overflow-hidden">
      <AnimatePresence>
        {isVisible && (
          <>
            {/* THE TRAILING HALO: Liquid movement */}
            <motion.div
              style={{ x: haloX, y: haloY, translateX: "-50%", translateY: "-50%" }}
              initial={{ opacity: 0, scale: 0 }}
              animate={{
                opacity: 1,
                scale: isHovering ? 2.5 : isClicking ? 0.8 : 1,
                rotate: isHovering ? 90 : 0,
              }}
              exit={{ opacity: 0, scale: 0 }}
              className={`absolute rounded-full border border-teal-400/40 
                ${isHovering ? "w-12 h-12 bg-teal-400/5" : "w-8 h-8"} 
                transition-colors duration-500 ease-out`}
            >
              {/* Optional: Small accent dots on the halo when hovering */}
              {isHovering && (
                <div className="absolute inset-0 border-t-2 border-cyan-400 rounded-full animate-spin-slow" />
              )}
            </motion.div>

            {/* THE LEAD DOT: Precise and Glowing */}
            <motion.div
              style={{ x: dotX, y: dotY, translateX: "-50%", translateY: "-50%" }}
              animate={{
                width: isHovering ? 4 : 6,
                height: isHovering ? 4 : 6,
                backgroundColor: isHovering ? "#22d3ee" : "#14b8a6",
                boxShadow: isHovering 
                  ? "0 0 20px 4px rgba(34, 211, 238, 0.6)" 
                  : "0 0 10px 2px rgba(20, 184, 166, 0.4)",
              }}
              className="absolute rounded-full"
            />
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

export default CustomCursor;