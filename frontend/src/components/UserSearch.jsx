import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Search, User, X, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const UserSearch = ({ onSelect, selectedUser, placeholder = "Search for a user..." }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const search = async () => {
      if (query.length < 2) {
        setResults([]);
        return;
      }
      setIsLoading(true);
      try {
        const token = localStorage.getItem('token'); // Assuming token is stored here or passed via context
        const res = await axios.get(`/api/auth/search?query=${query}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setResults(res.data);
      } catch (error) {
        console.error('Search error', error);
      } finally {
        setIsLoading(false);
      }
    };

    const debounce = setTimeout(search, 300);
    return () => clearTimeout(debounce);
  }, [query]);

  const handleSelect = (user) => {
    onSelect(user);
    setQuery('');
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <div className="relative">
        {selectedUser ? (
          <div className="flex items-center justify-between bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-200 dark:border-indigo-800 p-2.5 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-indigo-500 text-white flex items-center justify-center text-sm font-bold">
                {selectedUser.name.charAt(0)}
              </div>
              <div>
                <p className="text-sm font-semibold text-indigo-900 dark:text-indigo-300">{selectedUser.name}</p>
                <p className="text-xs text-indigo-600 dark:text-indigo-400">{selectedUser.email}</p>
              </div>
            </div>
            <button 
              type="button"
              onClick={() => onSelect(null)} 
              className="p-1.5 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 rounded-lg text-indigo-400 transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        ) : (
          <>
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
              <Search size={18} />
            </div>
            <input
              type="text"
              className="input-field pl-11"
              placeholder={placeholder}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setIsOpen(true);
              }}
              onFocus={() => setIsOpen(true)}
            />
          </>
        )}
      </div>

      <AnimatePresence>
        {isOpen && (query.length >= 2 || isLoading) && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute z-50 w-full mt-2 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800 overflow-hidden"
          >
            {isLoading ? (
              <div className="p-4 text-center text-slate-400 flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-sm font-medium">Searching...</span>
              </div>
            ) : results.length > 0 ? (
              <div className="max-h-60 overflow-y-auto">
                {results.map((user) => (
                  <button
                    key={user._id}
                    type="button"
                    className="w-full flex items-center gap-3 p-3 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-left group"
                    onClick={() => handleSelect(user)}
                  >
                    <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-center justify-center font-bold group-hover:bg-primary-100 group-hover:text-primary-600 transition-colors">
                      {user.name.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{user.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
                    </div>
                    <Check size={16} className="text-primary-500 opacity-0 group-hover:opacity-100" />
                  </button>
                ))}
              </div>
            ) : (
              <div className="p-4 text-center text-slate-400 text-sm font-medium">
                No users found
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserSearch;
