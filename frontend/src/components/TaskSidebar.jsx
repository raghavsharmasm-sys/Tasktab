import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, Clock, User, AlignLeft, CheckCircle, Trash2 } from 'lucide-react';
import { format } from 'date-fns';

const TaskSidebar = ({ task, isOpen, onClose, onUpdateStatus, onDelete }) => {
  if (!task) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-[60]"
          />
          
          {/* Sidebar */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-white dark:bg-slate-900 shadow-2xl z-[70] overflow-y-auto"
          >
            <div className="p-8 space-y-8">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 px-3 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full text-xs font-bold uppercase tracking-wider">
                  <CheckCircle size={14} />
                  {task.status}
                </div>
                <button 
                  onClick={onClose}
                  className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-400 hover:text-slate-600 transition-all"
                >
                  <X size={24} />
                </button>
              </div>

              {/* Content */}
              <div className="space-y-6">
                <h2 className="text-3xl font-bold text-slate-800 dark:text-white leading-tight">
                  {task.title}
                </h2>

                <div className="flex flex-wrap gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                      <User size={20} />
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 dark:text-slate-500 font-medium uppercase">Assigned To</p>
                      <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{task.assigned_to?.name || 'Unassigned'}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                      <Calendar size={20} />
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 dark:text-slate-500 font-medium uppercase">Due Date</p>
                      <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                        {task.due_date ? format(new Date(task.due_date), 'PPP') : 'No deadline'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200 font-bold">
                    <AlignLeft size={20} />
                    <h3>Description</h3>
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                    {task.description || 'No description provided for this task.'}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-8 border-t border-slate-100 dark:border-slate-800 space-y-4">
                <h4 className="text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Update Status</h4>
                <div className="grid grid-cols-1 gap-2">
                  {['Todo', 'In Progress', 'Completed'].map((status) => (
                    <button
                      key={status}
                      onClick={() => onUpdateStatus(task._id, status)}
                      className={`w-full p-4 rounded-2xl text-left font-semibold transition-all border-2 ${
                        task.status === status 
                          ? 'bg-primary-50 dark:bg-primary-900/20 border-primary-500 text-primary-700 dark:text-primary-400' 
                          : 'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-200 dark:hover:border-slate-600'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-8">
                <button 
                  onClick={() => onDelete(task._id)}
                  className="w-full p-4 rounded-2xl border-2 border-rose-100 dark:border-rose-900/30 text-rose-500 dark:text-rose-400 font-bold hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-all flex items-center justify-center gap-2"
                >
                  <Trash2 size={20} />
                  Delete Task
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default TaskSidebar;
