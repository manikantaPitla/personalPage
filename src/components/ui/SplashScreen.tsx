"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PORTFOLIO_DATA } from "@/data/portfolio";

const TERMINAL_LINES = [
  "> initializing environment...",
  "> fetching dependencies...",
  "> compiling assets...",
  `> mounting <${PORTFOLIO_DATA.shortName} />...`,
  "> system ready. welcome."
];

export default function SplashScreen({ onComplete }: { onComplete: () => void }) {
  const [isVisible, setIsVisible] = useState(true);
  const [lines, setLines] = useState<string[]>([]);
  const [isTyping, setIsTyping] = useState(true);

  useEffect(() => {
    let currentLineIndex = 0;
    
    const interval = setInterval(() => {
      setLines((prev) => [...prev, TERMINAL_LINES[currentLineIndex]]);
      currentLineIndex++;
      
      if (currentLineIndex >= TERMINAL_LINES.length) {
        clearInterval(interval);
        setIsTyping(false);
        
        // pause before dismissing the screen
        setTimeout(() => {
          setIsVisible(false);
          
          // let the exit animation finish 
          setTimeout(onComplete, 800); 
        }, 700);
      }
    }, 350);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: "-100%" }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[9999] flex flex-col bg-[#050505] font-mono p-8 sm:p-16"
        >
          <div className="max-w-4xl w-full mx-auto flex flex-col gap-3 text-sm sm:text-base text-accent md:mt-20">
            {lines.map((line, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center"
              >
                {line}
              </motion.div>
            ))}
            
            <div className="flex items-center h-6">
              <motion.div
                animate={{ opacity: [1, 0] }}
                transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
                className="w-2.5 h-5 bg-accent"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
