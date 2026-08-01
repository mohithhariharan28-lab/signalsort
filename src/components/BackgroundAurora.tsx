import React from 'react';
import { motion } from 'motion/react';

interface BackgroundAuroraProps {
  theme: 'dark' | 'light';
}

export const BackgroundAurora: React.FC<BackgroundAuroraProps> = ({ theme }) => {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none">
      {/* Base Canvas Gradient */}
      <div
        className={`absolute inset-0 transition-colors duration-700 ${
          theme === 'dark'
            ? 'bg-[#050713]'
            : 'bg-gradient-to-br from-slate-100 via-indigo-50/40 to-slate-200'
        }`}
      />

      {/* Grid Pattern Overlay */}
      <div
        className={`absolute inset-0 opacity-[0.03] ${
          theme === 'dark' ? 'bg-[radial-gradient(#ffffff_1px,transparent_1px)]' : 'bg-[radial-gradient(#000000_1px,transparent_1px)]'
        } [background-size:24px_24px]`}
      />

      {/* Floating Light Blob 1 - Electric Cyan */}
      <motion.div
        animate={{
          x: [0, 80, -40, 0],
          y: [0, -60, 50, 0],
          scale: [1, 1.2, 0.9, 1],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className={`absolute top-[-10%] left-[10%] w-[500px] h-[500px] rounded-full blur-[120px] opacity-40 ${
          theme === 'dark'
            ? 'bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600'
            : 'bg-gradient-to-r from-cyan-300 via-sky-300 to-indigo-300'
        }`}
      />

      {/* Floating Light Blob 2 - Electric Violet / Purple */}
      <motion.div
        animate={{
          x: [0, -90, 60, 0],
          y: [0, 70, -40, 0],
          scale: [1, 1.15, 0.95, 1],
        }}
        transition={{
          duration: 22,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className={`absolute top-[25%] right-[-5%] w-[600px] h-[600px] rounded-full blur-[140px] opacity-35 ${
          theme === 'dark'
            ? 'bg-gradient-to-r from-purple-700 via-violet-600 to-pink-600'
            : 'bg-gradient-to-r from-purple-300 via-indigo-300 to-pink-200'
        }`}
      />

      {/* Floating Light Blob 3 - Emerald / Mint Accent */}
      <motion.div
        animate={{
          x: [0, 60, -70, 0],
          y: [0, -80, 40, 0],
          scale: [0.9, 1.25, 1, 0.9],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className={`absolute bottom-[-10%] left-[25%] w-[550px] h-[550px] rounded-full blur-[130px] opacity-30 ${
          theme === 'dark'
            ? 'bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600'
            : 'bg-gradient-to-r from-emerald-200 via-teal-200 to-cyan-200'
        }`}
      />

      {/* Ambient Lighting Highlight */}
      <div
        className={`absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[300px] rounded-full blur-[100px] pointer-events-none opacity-20 ${
          theme === 'dark' ? 'bg-indigo-500' : 'bg-blue-400'
        }`}
      />
    </div>
  );
};
