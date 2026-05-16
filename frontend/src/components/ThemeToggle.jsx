import React from 'react';
import { motion } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <motion.button
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      onClick={toggleTheme}
      className="p-3 rounded-2xl glass flex items-center justify-center relative overflow-hidden"
    >
      <motion.div
        initial={false}
        animate={{
          y: theme === 'light' ? 0 : 40,
          opacity: theme === 'light' ? 1 : 0
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      >
        <Sun className="text-amber-500" size={20} />
      </motion.div>
      
      <motion.div
        initial={false}
        animate={{
          y: theme === 'dark' ? 0 : -40,
          opacity: theme === 'dark' ? 1 : 0
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        className="absolute"
      >
        <Moon className="text-indigo-400" size={20} />
      </motion.div>
    </motion.button>
  );
};

export default ThemeToggle;
