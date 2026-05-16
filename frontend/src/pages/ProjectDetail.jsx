import React, { useState, useEffect, useContext } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Plus, UserPlus, Calendar, Clock, X, GripVertical } from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDistanceToNow, isPast } from 'date-fns';

// DND Kit Imports
import {
  DndContext,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  defaultDropAnimationSideEffects,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// Custom Components
import UserSearch from '../components/UserSearch';
import TaskSidebar from '../components/TaskSidebar';

const SortableTask = ({ task, onClick }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: task._id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
  };

  const isOverdue = task.due_date && isPast(new Date(task.due_date)) && task.status !== 'Completed';

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-white dark:bg-slate-900 p-5 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 hover:shadow-md dark:hover:shadow-lg dark:hover:shadow-black/20 transition-all cursor-pointer group relative"
      onClick={() => onClick(task)}
    >
      <div 
        {...attributes} 
        {...listeners}
        className="absolute right-4 top-5 p-1 text-slate-300 hover:text-slate-500 cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <GripVertical size={18} />
      </div>

      <h4 className="font-semibold text-slate-800 dark:text-slate-100 mb-2 leading-tight pr-6">{task.title}</h4>
      {task.description && <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 line-clamp-2">{task.description}</p>}
      
      <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
        {task.due_date && (
          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg ${
            isOverdue ? 'bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400' : 'bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
          }`}>
            <Calendar size={14} />
            {formatDistanceToNow(new Date(task.due_date), { addSuffix: true })}
          </div>
        )}
        <div className="flex items-center gap-1.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 px-2.5 py-1 rounded-lg ml-auto">
          <Clock size={14} />
          {task.assigned_to?.name || 'Unassigned'}
        </div>
      </div>
    </div>
  );
};

const ProjectDetail = () => {
  const { id } = useParams();
  const [tasks, setTasks] = useState([]);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  
  const [newTask, setNewTask] = useState({ title: '', description: '', due_date: '', assigned_to: null });
  const [newMember, setNewMember] = useState(null);
  
  const { user } = useContext(AuthContext);
  const [isLoading, setIsLoading] = useState(true);
  const [activeId, setActiveId] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => {
    fetchTasks();
  }, [id]);

  const fetchTasks = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const res = await axios.get(`/api/tasks?projectId=${id}`, config);
      setTasks(res.data);
    } catch (error) {
      toast.error('Error fetching tasks');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    const taskData = { 
      ...newTask, 
      project_id: id,
      assigned_to: newTask.assigned_to?._id || null 
    };
    
    const promise = axios.post('/api/tasks', taskData, { headers: { Authorization: `Bearer ${user.token}` } });
    
    toast.promise(promise, {
      loading: 'Creating task...',
      success: () => {
        setShowTaskModal(false);
        setNewTask({ title: '', description: '', due_date: '', assigned_to: null });
        fetchTasks();
        return 'Task created successfully!';
      },
      error: 'Error creating task'
    });
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!newMember) return toast.error('Please select a member');
    
    const promise = axios.post(`/api/projects/${id}/members`, { userId: newMember._id }, { headers: { Authorization: `Bearer ${user.token}` } });
    
    toast.promise(promise, {
      loading: 'Adding member...',
      success: () => {
        setShowMemberModal(false);
        setNewMember(null);
        return 'Member added successfully!';
      },
      error: (err) => err.response?.data?.message || 'Error adding member'
    });
  };

  const updateTaskStatus = async (taskId, status) => {
    try {
      await axios.put(`/api/tasks/${taskId}`, { status }, { headers: { Authorization: `Bearer ${user.token}` } });
      setTasks(prev => prev.map(t => t._id === taskId ? { ...t, status } : t));
      if (selectedTask?._id === taskId) {
        setSelectedTask(prev => ({ ...prev, status }));
      }
    } catch (error) {
      toast.error('Failed to update status');
      fetchTasks();
    }
  };

  const deleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    
    try {
      await axios.delete(`/api/tasks/${taskId}`, { headers: { Authorization: `Bearer ${user.token}` } });
      setTasks(prev => prev.filter(t => t._id !== taskId));
      setSelectedTask(null);
      toast.success('Task deleted');
    } catch (error) {
      toast.error('Failed to delete task');
    }
  };

  const handleDragStart = (event) => {
    setActiveId(event.active.id);
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const activeTask = tasks.find(t => t._id === active.id);
    const overId = over.id;

    // Determine if we dropped over a column or another task
    let newStatus = activeTask.status;
    if (['Todo', 'In Progress', 'Completed'].includes(overId)) {
      newStatus = overId;
    } else {
      const overTask = tasks.find(t => t._id === overId);
      if (overTask) newStatus = overTask.status;
    }

    if (activeTask.status !== newStatus) {
      updateTaskStatus(active.id, newStatus);
    }
  };

  const columns = ['Todo', 'In Progress', 'Completed'];

  if (isLoading) return <div className="p-8 flex justify-center"><div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div></div>;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="space-y-6 h-full flex flex-col relative">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 glass p-6 rounded-2xl">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white tracking-tight">Task Board</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Manage project tasks here.</p>
          </div>
          {user.role === 'Admin' && (
            <div className="flex gap-3 w-full md:w-auto">
              <button onClick={() => setShowMemberModal(true)} className="btn-secondary flex-1 md:flex-none">
                <UserPlus size={18} /> Add Member
              </button>
              <button onClick={() => setShowTaskModal(true)} className="btn-primary flex-1 md:flex-none">
                <Plus size={18} /> New Task
              </button>
            </div>
          )}
        </div>

        <div className="flex gap-6 overflow-x-auto pb-6 flex-1 min-h-[500px]">
          {columns.map(status => (
            <div key={status} className="flex-1 min-w-[320px] flex flex-col">
              <div className="bg-slate-200/40 dark:bg-slate-900/40 rounded-3xl p-5 border border-slate-200/60 dark:border-slate-800/60 flex flex-col h-full">
                <h3 className="font-bold text-slate-700 dark:text-slate-300 mb-5 flex items-center justify-between px-1">
                  {status}
                  <span className="bg-white/60 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 text-xs px-2.5 py-1 rounded-full font-semibold shadow-sm">
                    {tasks.filter(t => t.status === status).length}
                  </span>
                </h3>
                
                <SortableContext 
                  id={status}
                  items={tasks.filter(t => t.status === status).map(t => t._id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-4 flex-1 overflow-y-auto pr-2 pb-2 min-h-[150px]">
                    {tasks.filter(t => t.status === status).map(task => (
                      <SortableTask key={task._id} task={task} onClick={setSelectedTask} />
                    ))}
                    {tasks.filter(t => t.status === status).length === 0 && (
                      <div className="h-24 border-2 border-dashed border-slate-300/50 dark:border-slate-700/50 rounded-2xl flex items-center justify-center text-sm text-slate-400 dark:text-slate-500 font-medium">
                        Drop tasks here
                      </div>
                    )}
                  </div>
                </SortableContext>
              </div>
            </div>
          ))}
        </div>

        {/* Modals */}
        <AnimatePresence>
          {showTaskModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowTaskModal(false)} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="glass bg-white/95 dark:bg-slate-900/95 p-8 rounded-3xl w-full max-w-md relative z-10 shadow-2xl">
                <button onClick={() => setShowTaskModal(false)} className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"><X size={20} /></button>
                <h2 className="text-2xl font-bold mb-6 text-slate-800 dark:text-white">Create New Task</h2>
                <form onSubmit={handleCreateTask} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Task Title</label>
                    <input type="text" className="input-field" value={newTask.title} onChange={e => setNewTask({...newTask, title: e.target.value})} required placeholder="E.g., Design homepage" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Description</label>
                    <textarea className="input-field" rows="3" value={newTask.description} onChange={e => setNewTask({...newTask, description: e.target.value})} placeholder="Add details..."></textarea>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Due Date</label>
                    <input type="date" className="input-field" value={newTask.due_date} onChange={e => setNewTask({...newTask, due_date: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Assign To</label>
                    <UserSearch 
                      selectedUser={newTask.assigned_to} 
                      onSelect={(user) => setNewTask({...newTask, assigned_to: user})} 
                      placeholder="Search members..."
                    />
                  </div>
                  <div className="flex justify-end gap-3 mt-8">
                    <button type="button" onClick={() => setShowTaskModal(false)} className="btn-secondary">Cancel</button>
                    <button type="submit" className="btn-primary">Create Task</button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}

          {showMemberModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowMemberModal(false)} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="glass bg-white/95 dark:bg-slate-900/95 p-8 rounded-3xl w-full max-w-md relative z-10 shadow-2xl">
                <button onClick={() => setShowMemberModal(false)} className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"><X size={20} /></button>
                <h2 className="text-2xl font-bold mb-6 text-slate-800 dark:text-white">Add Member</h2>
                <form onSubmit={handleAddMember} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Search User</label>
                    <UserSearch 
                      selectedUser={newMember} 
                      onSelect={setNewMember} 
                      placeholder="Type name or email..."
                    />
                  </div>
                  <div className="flex justify-end gap-3 mt-8">
                    <button type="button" onClick={() => setShowMemberModal(false)} className="btn-secondary">Cancel</button>
                    <button type="submit" className="btn-primary" disabled={!newMember}>Add Member</button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <TaskSidebar 
          task={selectedTask}
          isOpen={!!selectedTask}
          onClose={() => setSelectedTask(null)}
          onUpdateStatus={updateTaskStatus}
          onDelete={deleteTask}
        />

        <DragOverlay dropAnimation={{
          sideEffects: defaultDropAnimationSideEffects({
            styles: {
              active: {
                opacity: '0.5',
              },
            },
          }),
        }}>
          {activeId ? (
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl shadow-xl border border-primary-200 dark:border-primary-800 rotate-3 scale-105 cursor-grabbing">
              <h4 className="font-semibold text-slate-800 dark:text-slate-100 mb-2">{tasks.find(t => t._id === activeId)?.title}</h4>
              <p className="text-xs text-slate-400 dark:text-slate-500 font-medium uppercase tracking-wider">Moving Task...</p>
            </div>
          ) : null}
        </DragOverlay>
      </div>
    </DndContext>
  );
};

export default ProjectDetail;
