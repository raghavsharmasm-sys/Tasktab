import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { CheckCircle, Clock, AlertCircle, ListTodo, Activity, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        const res = await axios.get('/api/dashboard', config);
        setStats(res.data);
      } catch (error) {
        console.error('Error fetching dashboard stats', error);
      }
    };
    fetchStats();
  }, [user]);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  if (!stats) return (
    <div className="space-y-8">
      <div className="h-10 bg-slate-200/50 rounded-lg w-1/4 animate-pulse"></div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-slate-200/50 rounded-2xl animate-pulse"></div>)}
      </div>
      <div className="h-64 bg-slate-200/50 rounded-2xl animate-pulse"></div>
    </div>
  );

  const StatCard = ({ title, value, icon: Icon, colorClass, bgClass, darkBgClass }) => (
    <motion.div variants={itemVariants} className="glass p-6 rounded-2xl flex items-center gap-6 group cursor-default">
      <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110 ${bgClass} ${darkBgClass} ${colorClass}`}>
        <Icon size={32} />
      </div>
      <div>
        <h3 className="text-slate-500 dark:text-slate-400 font-medium">{title}</h3>
        <p className={`text-4xl font-bold ${colorClass}`}>{value}</p>
      </div>
    </motion.div>
  );

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8"
    >
      <motion.div variants={itemVariants} className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-bold text-slate-800 dark:text-white tracking-tight">Dashboard</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 text-lg">Welcome back, {user.name}!</p>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Tasks" value={stats.total} icon={ListTodo} colorClass="text-primary-600 dark:text-primary-400" bgClass="bg-primary-100" darkBgClass="dark:bg-primary-900/30" />
        <StatCard title="In Progress" value={stats.pending} icon={Clock} colorClass="text-amber-600 dark:text-amber-400" bgClass="bg-amber-100" darkBgClass="dark:bg-amber-900/30" />
        <StatCard title="Completed" value={stats.completed} icon={CheckCircle} colorClass="text-emerald-600 dark:text-emerald-400" bgClass="bg-emerald-100" darkBgClass="dark:bg-emerald-900/30" />
        <StatCard title="Overdue" value={stats.overdue} icon={AlertCircle} colorClass="text-rose-600 dark:text-rose-400" bgClass="bg-rose-100" darkBgClass="dark:bg-rose-900/30" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <motion.div variants={itemVariants} className="lg:col-span-2 glass p-8 rounded-3xl flex flex-col justify-center items-start relative overflow-hidden">
          <div className="absolute -right-20 -top-20 w-64 h-64 bg-primary-100 dark:bg-primary-900/20 rounded-full blur-3xl opacity-50 pointer-events-none"></div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-4 relative z-10">Ready to tackle your tasks?</h2>
          <p className="text-slate-600 dark:text-slate-300 mb-8 max-w-md relative z-10 text-lg">Navigate to your projects to start managing tasks, collaborating with your team, and tracking progress.</p>
          <Link to="/projects" className="btn-primary relative z-10">
            View Projects <ArrowRight size={18} />
          </Link>
        </motion.div>

        <motion.div variants={itemVariants} className="glass p-6 rounded-3xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Activity size={20} />
            </div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-white">Recent Activity</h2>
          </div>
          
          <div className="space-y-4">
            {stats.recentActivity && stats.recentActivity.length > 0 ? (
              stats.recentActivity.map((task, idx) => (
                <div key={task._id} className="relative pl-6 pb-4 border-l-2 border-slate-100 dark:border-slate-800 last:border-transparent last:pb-0">
                  <div className="absolute left-[-9px] top-1 w-4 h-4 rounded-full border-2 border-white dark:border-slate-900 bg-indigo-500"></div>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">{task.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                    <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md truncate max-w-[100px]">{task.project_id?.name || 'Unknown'}</span>
                    <span>• {task.status}</span>
                  </p>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500 italic text-center py-4">No recent activity found.</p>
            )}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Dashboard;
