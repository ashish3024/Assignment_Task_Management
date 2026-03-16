'use client';
import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import {
  Plus, LogOut, Search, Filter, CheckSquare, BarChart2,
  RefreshCw, ChevronLeft, ChevronRight, User
} from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { authApi } from '@/hooks/useAuth';
import { tasksApi } from '@/hooks/useTasks';
import { Task, TaskFilters, TaskStats, TasksResponse } from '@/types';
import TaskCard from '@/components/tasks/TaskCard';
import TaskModal from '@/components/tasks/TaskModal';
import StatsBar from '@/components/tasks/StatsBar';

export default function DashboardPage() {
  const router = useRouter();
  const { user, setUser, logout } = useAuthStore();

  const [tasksData, setTasksData] = useState<TasksResponse | null>(null);
  const [stats, setStats] = useState<TaskStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);

  const [filters, setFilters] = useState<TaskFilters>({ page: 1, limit: 9, status: '', search: '', sortBy: 'createdAt', order: 'desc' });
  const [searchInput, setSearchInput] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Auth guard
  useEffect(() => {
    authApi.getMe()
      .then((data) => setUser(data.user))
      .catch(() => { logout(); router.replace('/login'); });
  }, []);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const data = await tasksApi.getTasks(filters);
      setTasksData(data);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const fetchStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const data = await tasksApi.getStats();
      setStats(data);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);
  useEffect(() => { fetchStats(); }, []);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters((prev) => ({ ...prev, search: searchInput, page: 1 }));
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const handleLogout = async () => {
    try {
      await authApi.logout();
      logout();
      router.push('/login');
    } catch {
      logout();
      router.push('/login');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this task?')) return;
    try {
      await tasksApi.deleteTask(id);
      toast.success('Task deleted');
      fetchTasks();
      fetchStats();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setEditingTask(null);
  };

  const handleSaved = () => {
    fetchTasks();
    fetchStats();
    handleModalClose();
  };

  const handleStatusFilter = (status: string) => {
    setFilters((prev) => ({ ...prev, status: status as any, page: 1 }));
  };

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-slate-900/80 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-brand-500/10 border border-brand-500/30 rounded-lg flex items-center justify-center">
              <CheckSquare className="w-4 h-4 text-brand-500" />
            </div>
            <span className="font-bold text-white text-lg">TaskFlow</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 bg-slate-800 rounded-lg px-3 py-1.5">
              <User className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-slate-300 text-sm">{user?.name}</span>
            </div>
            <button onClick={handleLogout} className="btn-secondary gap-2 text-xs">
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Stats */}
        <StatsBar stats={stats} loading={statsLoading} />

        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-3 mt-8 mb-6">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              className="input pl-10"
              placeholder="Search tasks..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>

          {/* Status Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <select
              className="input pl-10 pr-8 appearance-none cursor-pointer min-w-[160px]"
              value={filters.status}
              onChange={(e) => handleStatusFilter(e.target.value)}
            >
              <option value="">All Status</option>
              <option value="todo">To Do</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          {/* Sort */}
          <select
            className="input cursor-pointer min-w-[140px]"
            value={`${filters.sortBy}-${filters.order}`}
            onChange={(e) => {
              const [sortBy, order] = e.target.value.split('-') as [string, 'asc' | 'desc'];
              setFilters((prev) => ({ ...prev, sortBy, order, page: 1 }));
            }}
          >
            <option value="createdAt-desc">Newest First</option>
            <option value="createdAt-asc">Oldest First</option>
            <option value="title-asc">Title A-Z</option>
            <option value="title-desc">Title Z-A</option>
          </select>

          {/* Add Task */}
          <button className="btn-primary whitespace-nowrap" onClick={() => setModalOpen(true)}>
            <Plus className="w-4 h-4" />
            New Task
          </button>
        </div>

        {/* Task Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="card animate-pulse h-36">
                <div className="h-4 bg-slate-700 rounded w-3/4 mb-3" />
                <div className="h-3 bg-slate-700 rounded w-full mb-2" />
                <div className="h-3 bg-slate-700 rounded w-2/3" />
              </div>
            ))}
          </div>
        ) : tasksData?.tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mb-4">
              <CheckSquare className="w-8 h-8 text-slate-600" />
            </div>
            <h3 className="text-slate-300 font-semibold text-lg mb-2">No tasks found</h3>
            <p className="text-slate-500 text-sm mb-6">
              {filters.search || filters.status ? 'Try adjusting your filters' : 'Create your first task to get started'}
            </p>
            {!filters.search && !filters.status && (
              <button className="btn-primary" onClick={() => setModalOpen(true)}>
                <Plus className="w-4 h-4" /> Create Task
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-fade-in">
            {tasksData?.tasks.map((task) => (
              <TaskCard key={task._id} task={task} onEdit={handleEdit} onDelete={handleDelete} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {tasksData && tasksData.pagination.totalPages > 1 && (
          <div className="flex items-center justify-between mt-8">
            <p className="text-slate-400 text-sm">
              Showing {((filters.page! - 1) * filters.limit!) + 1}–
              {Math.min(filters.page! * filters.limit!, tasksData.pagination.totalCount)} of{' '}
              {tasksData.pagination.totalCount} tasks
            </p>
            <div className="flex items-center gap-2">
              <button
                className="btn-secondary p-2"
                disabled={!tasksData.pagination.hasPrevPage}
                onClick={() => setFilters((p) => ({ ...p, page: p.page! - 1 }))}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-slate-300 text-sm px-2">
                {tasksData.pagination.currentPage} / {tasksData.pagination.totalPages}
              </span>
              <button
                className="btn-secondary p-2"
                disabled={!tasksData.pagination.hasNextPage}
                onClick={() => setFilters((p) => ({ ...p, page: p.page! + 1 }))}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Task Modal */}
      {modalOpen && (
        <TaskModal
          task={editingTask}
          onClose={handleModalClose}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
