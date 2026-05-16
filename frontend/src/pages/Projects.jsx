import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Plus, FolderKanban, Users, X, LayoutTemplate } from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const { user } = useContext(AuthContext);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const res = await axios.get('/api/projects', config);
      setProjects(res.data);
    } catch (error) {
      toast.error('Error fetching projects');
      console.error('Error fetching projects', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    const promise = axios.post('/api/projects', { name, description }, { headers: { Authorization: `Bearer ${user.token}` } });
    
    toast.promise(promise, {
      loading: 'Creating project...',
      success: () => {
        setShowModal(false);
        setName('');
        setDescription('');
        fetchProjects();
        return 'Project created successfully!';
      },
      error: 'Error creating project'
    });
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  const modalVariants = {
    hidden: { opacity: 0, scale: 0.95, y: 20 },
    show: { opacity: 1, scale: 1, y: 0, transition: { type: "spring", duration: 0.5, bounce: 0.3 } },
    exit: { opacity: 0, scale: 0.95, y: 20, transition: { duration: 0.2 } }
  };

  if (isLoading) return <div className="p-8 flex justify-center"><div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div></div>;

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-8">
      <motion.div variants={itemVariants} className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-bold text-slate-800 dark:text-white tracking-tight">Projects</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 text-lg">Manage and oversee all your workspaces.</p>
        </div>
        {user.role === 'Admin' && (
          <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
            <Plus size={20} /> New Project
          </button>
        )}
      </motion.div>

      {projects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <motion.div variants={itemVariants} key={project._id}>
              <Link to={`/projects/${project._id}`} className="glass p-6 rounded-3xl group block h-full flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-4 mb-5">
                    <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-2xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                      <LayoutTemplate size={24} />
                    </div>
                    <h2 className="text-xl font-bold text-slate-800 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors leading-tight">{project.name}</h2>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 text-sm mb-8 line-clamp-3 leading-relaxed">{project.description || 'No description provided.'}</p>
                </div>
                <div className="flex items-center justify-between text-sm border-t border-slate-100 dark:border-slate-800 pt-4 mt-auto">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">By {project.created_by?.name || 'Unknown'}</span>
                  <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg font-medium">
                    <Users size={14} />
                    <span>{project.members?.length || 0}</span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      ) : (
        <motion.div variants={itemVariants} className="text-center py-24 glass rounded-3xl border-dashed border-2 border-slate-300/50 dark:border-slate-700/50 bg-white/40 dark:bg-slate-900/40">
          <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6">
            <FolderKanban size={40} className="text-slate-400 dark:text-slate-500" />
          </div>
          <h3 className="text-2xl font-bold text-slate-700 dark:text-slate-200">No projects yet</h3>
          <p className="text-slate-500 dark:text-slate-400 mt-3 text-lg max-w-md mx-auto">Get started by creating a new project or ask your administrator to invite you to one.</p>
          {user.role === 'Admin' && (
            <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2 mx-auto mt-8">
              <Plus size={20} /> Create First Project
            </button>
          )}
        </motion.div>
      )}

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowModal(false)} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
            <motion.div variants={modalVariants} initial="hidden" animate="show" exit="exit" className="glass bg-white/95 dark:bg-slate-900/95 p-8 rounded-3xl w-full max-w-md relative z-10">
              <button onClick={() => setShowModal(false)} className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"><X size={20} /></button>
              <h2 className="text-2xl font-bold mb-6 text-slate-800 dark:text-white">Create New Project</h2>
              <form onSubmit={handleCreateProject} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Project Name</label>
                  <input type="text" className="input-field" value={name} onChange={(e) => setName(e.target.value)} required placeholder="E.g., Website Redesign" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Description</label>
                  <textarea className="input-field" rows="3" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What is this project about?"></textarea>
                </div>
                <div className="flex justify-end gap-3 mt-8">
                  <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                  <button type="submit" className="btn-primary">Create Project</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default Projects;
