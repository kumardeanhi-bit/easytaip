import { motion } from 'framer-motion';
import {
  Image,
  Video,
  Sparkles,
  Download,
  Trash2,
  Clock,
  RefreshCw,
} from 'lucide-react';
import type { GenerationResponse } from '../lib/api';

interface GenerationCardProps {
  item: GenerationResponse;
  onDelete?: (id: string) => void;
  onDownload?: (url: string) => void;
}

const typeIcons: Record<string, React.ElementType> = {
  image: Image,
  video: Video,
  motion: Video,
  influencer: Sparkles,
};

const typeLabels: Record<string, string> = {
  image: 'Image',
  video: 'Video',
  motion: 'Motion Capture',
  influencer: 'AI Influencer',
};

const statusConfig: Record<string, { color: string; label: string }> = {
  pending: { color: 'text-yellow-400 bg-yellow-500/10', label: 'Pending' },
  processing: { color: 'text-primary-400 bg-primary-500/10', label: 'Processing' },
  completed: { color: 'text-accent-400 bg-accent-500/10', label: 'Completed' },
  failed: { color: 'text-red-400 bg-red-500/10', label: 'Failed' },
};

export default function GenerationCard({ item, onDelete, onDownload }: GenerationCardProps) {
  const Icon = typeIcons[item.type] || Sparkles;
  const status = statusConfig[item.status] || statusConfig.pending;
  const isCompleted = item.status === 'completed';

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (mins < 60) return `${mins}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="group relative rounded-2xl overflow-hidden glass hover:bg-white/[0.07] transition-all duration-300"
    >
      {/* Thumbnail or placeholder */}
      <div className="aspect-video relative overflow-hidden bg-gray-800">
        {item.thumbnail_url || item.output_url ? (
          <img
            src={item.thumbnail_url || item.output_url}
            alt={item.prompt}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            {item.status === 'processing' ? (
              <RefreshCw className="w-8 h-8 text-primary-400 animate-spin" />
            ) : (
              <Icon className="w-10 h-10 text-gray-600" />
            )}
          </div>
        )}

        {/* Overlay */}
        {isCompleted && (
          <div className="absolute inset-0 bg-gradient-to-t from-gray-950/80 via-transparent to-transparent 
                          opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <div className="absolute bottom-3 right-3 flex gap-2">
              {onDownload && (
                <button
                  onClick={() => onDownload(item.output_url!)}
                  className="p-2 rounded-lg bg-white/10 backdrop-blur hover:bg-white/20 transition-colors"
                >
                  <Download className="w-4 h-4" />
                </button>
              )}
              {onDelete && (
                <button
                  onClick={() => onDelete(item.id)}
                  className="p-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 transition-colors"
                >
                  <Trash2 className="w-4 h-4 text-red-400" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Icon className="w-3.5 h-3.5 text-gray-500" />
            <span className="text-xs text-gray-500">{typeLabels[item.type]}</span>
          </div>
          <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${status.color}`}>
            {status.label}
          </span>
        </div>

        <p className="text-sm text-gray-300 line-clamp-2 leading-relaxed">
          {item.prompt}
        </p>

        <div className="flex items-center gap-1.5 mt-3 text-xs text-gray-600">
          <Clock className="w-3 h-3" />
          {formatDate(item.created_at)}
        </div>
      </div>
    </motion.div>
  );
}
