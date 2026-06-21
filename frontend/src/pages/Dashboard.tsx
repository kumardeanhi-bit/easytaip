import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Sparkles,
  Image,
  Video,
  Users,
  Clock,
  Plus,
  Folder,
  Trash2,
  ExternalLink,
  BarChart3,
  CreditCard,
  Activity,
  Zap,
  RefreshCw,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import GenerationCard from '../components/GenerationCard';

const recentActivity = [
  {
    id: 'a1',
    type: 'image' as const,
    prompt: 'Serene mountain lake at sunset',
    status: 'completed' as const,
    thumbnail_url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400',
    created_at: new Date(Date.now() - 600000).toISOString(),
    output_url: '#',
  },
  {
    id: 'a2',
    type: 'video' as const,
    prompt: 'Product showcase for luxury watch',
    status: 'completed' as const,
    thumbnail_url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=400',
    created_at: new Date(Date.now() - 1800000).toISOString(),
    output_url: '#',
  },
  {
    id: 'a3',
    type: 'influencer' as const,
    prompt: 'Professional CEO portrait, office background',
    status: 'processing' as const,
    created_at: new Date(Date.now() - 300000).toISOString(),
  },
];

const projects = [
  { id: 'p1', name: 'Social Media Campaign', type: 'influencer', count: 12, updated: '2h ago' },
  { id: 'p2', name: 'Product Launch Video', type: 'video', count: 5, updated: '1d ago' },
  { id: 'p3', name: 'Brand Assets', type: 'image', count: 24, updated: '3d ago' },
  { id: 'p4', name: 'Character Animation', type: 'motion', count: 3, updated: '5d ago' },
];

const statsCards = [
  { icon: Sparkles, label: 'Total Generations', value: '128', color: 'text-primary-400', bg: 'bg-primary-500/10' },
  { icon: CreditCard, label: 'Credits Used', value: '342', color: 'text-accent-400', bg: 'bg-accent-500/10' },
  { icon: Folder, label: 'Projects', value: '8', color: 'text-blue-400', bg: 'bg-blue-500/10' },
  { icon: Clock, label: 'Time Saved', value: '~12h', color: 'text-purple-400', bg: 'bg-purple-500/10' },
];

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<'overview' | 'projects' | 'activity'>('overview');

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold">Dashboard</h1>
            <p className="text-gray-400 mt-1">Welcome back! Here's your creative overview.</p>
          </div>
          <Link to="/studio" className="btn-primary flex items-center gap-2 !py-3 w-fit">
            <Sparkles className="w-4 h-4" />
            New Generation
          </Link>
        </div>

        {/* Credits bar */}
        <div className="p-6 rounded-2xl glass mb-8">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-yellow-400" />
              <span className="font-semibold">Available Credits</span>
            </div>
            <span className="text-2xl font-bold text-accent-400">150</span>
          </div>
          <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: '30%' }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full"
            />
          </div>
          <p className="text-xs text-gray-500 mt-2">150 of 500 credits remaining</p>
        </div>

        {/* Stats */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statsCards.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="p-5 rounded-2xl glass"
            >
              <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center mb-3`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-xs text-gray-500 mt-1">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {(['overview', 'projects', 'activity'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition-all ${
                activeTab === tab
                  ? 'bg-primary-500/20 text-primary-300 border border-primary-500/30'
                  : 'glass text-gray-400 hover:text-gray-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Overview tab */}
        {activeTab === 'overview' && (
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Quick Actions */}
            <div className="p-6 rounded-2xl glass">
              <h2 className="font-semibold mb-4 flex items-center gap-2">
                <Zap className="w-4 h-4 text-yellow-400" />
                Quick Actions
              </h2>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { icon: Image, label: 'Generate Image', link: '/generate/image', color: 'from-blue-500 to-cyan-500' },
                  { icon: Video, label: 'Generate Video', link: '/generate/video', color: 'from-emerald-500 to-teal-500' },
                  { icon: Users, label: 'AI Influencer', link: '/studio', color: 'from-purple-500 to-pink-500' },
                  { icon: BarChart3, label: 'Motion Capture', link: '/generate/motion', color: 'from-orange-500 to-red-500' },
                ].map((action) => (
                  <Link
                    key={action.label}
                    to={action.link}
                    className="p-4 rounded-xl bg-gray-800/50 border border-gray-700 hover:border-gray-600 transition-all group"
                  >
                    <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${action.color} p-2 mb-2`}>
                      <action.icon className="w-full h-full text-white" />
                    </div>
                    <p className="text-sm font-medium text-gray-200 group-hover:text-white transition-colors">
                      {action.label}
                    </p>
                  </Link>
                ))}
              </div>
            </div>

            {/* Recent Activity */}
            <div className="p-6 rounded-2xl glass">
              <h2 className="font-semibold mb-4 flex items-center gap-2">
                <Activity className="w-4 h-4 text-primary-400" />
                Recent Activity
              </h2>
              <div className="space-y-3">
                {recentActivity.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 p-3 rounded-xl bg-gray-800/30">
                    {item.thumbnail_url ? (
                      <img src={item.thumbnail_url} alt="" className="w-10 h-10 rounded-lg object-cover" />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-gray-700 flex items-center justify-center">
                        <RefreshCw className="w-4 h-4 text-primary-400 animate-spin" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-300 truncate">{item.prompt}</p>
                      <p className="text-xs text-gray-600">
                        {new Date(item.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                      item.status === 'completed'
                        ? 'text-accent-400 bg-accent-500/10'
                        : 'text-primary-400 bg-primary-500/10'
                    }`}>
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Projects tab */}
        {activeTab === 'projects' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-gray-400">{projects.length} projects</p>
              <button className="btn-secondary text-sm !py-2 !px-4 flex items-center gap-2">
                <Plus className="w-4 h-4" />
                New Project
              </button>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {projects.map((project) => (
                <motion.div
                  key={project.id}
                  whileHover={{ y: -4 }}
                  className="p-5 rounded-2xl glass group cursor-pointer"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center">
                      <Folder className="w-5 h-5 text-primary-400" />
                    </div>
                    <button className="opacity-0 group-hover:opacity-100 transition-opacity">
                      <Trash2 className="w-4 h-4 text-gray-500 hover:text-red-400" />
                    </button>
                  </div>
                  <h3 className="font-medium text-gray-200 mb-1">{project.name}</h3>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span className="capitalize">{project.type}</span>
                    <span>·</span>
                    <span>{project.count} files</span>
                  </div>
                  <p className="text-[10px] text-gray-600 mt-2">Updated {project.updated}</p>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Activity tab */}
        {activeTab === 'activity' && (
          <div className="p-6 rounded-2xl glass">
            <h2 className="font-semibold mb-4">All Activity</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {recentActivity.map((item) => (
                <GenerationCard
                  key={item.id}
                  item={item}
                  onDelete={(id) => console.log('Delete', id)}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
