import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Video,
  Send,
  RefreshCw,
  Upload,
  Image as ImageIcon,
  Sparkles,
  Clock,
  Settings,
} from 'lucide-react';
import FileUpload from '../components/FileUpload';
import ModelSelector from '../components/ModelSelector';
import LoadingSpinner from '../components/LoadingSpinner';

const videoLengths = [
  { id: '15', label: '15s' },
  { id: '30', label: '30s' },
  { id: '60', label: '60s' },
  { id: '120', label: '120s' },
];

const mockResults = [
  {
    id: 'vid1',
    type: 'video' as const,
    prompt: 'Cinematic drone footage over misty mountains at sunrise',
    status: 'completed' as const,
    thumbnail_url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=400',
    created_at: new Date(Date.now() - 3600000).toISOString(),
    output_url: '#',
  },
  {
    id: 'vid2',
    type: 'video' as const,
    prompt: 'Product showcase animation for luxury watch, rotating 360',
    status: 'processing' as const,
    created_at: new Date(Date.now() - 1200000).toISOString(),
  },
];

export default function VideoGen() {
  const [mode, setMode] = useState<'text' | 'image'>('text');
  const [prompt, setPrompt] = useState('');
  const [imageRef, setImageRef] = useState<File | null>(null);
  const [length, setLength] = useState('30');
  const [isGenerating, setIsGenerating] = useState(false);
  const [results, setResults] = useState(mockResults);

  const handleGenerate = async () => {
    if (mode === 'text' && !prompt.trim()) return;
    if (mode === 'image' && !imageRef) return;
    setIsGenerating(true);
    await new Promise((r) => setTimeout(r, 4000));
    setIsGenerating(false);
    setResults((prev) => [
      {
        id: `vid-${Date.now()}`,
        type: 'video',
        prompt: prompt || 'Video from image reference',
        status: 'completed',
        thumbnail_url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=400',
        created_at: new Date().toISOString(),
        output_url: '#',
      },
      ...prev,
    ]);
  };

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Video Generation</h1>
          <p className="text-gray-400 mt-1">Create stunning videos from text or images</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left */}
          <div className="lg:col-span-2 space-y-6">
            {/* Mode toggle */}
            <div className="flex gap-2 p-1.5 rounded-2xl glass w-fit">
              <button
                onClick={() => setMode('text')}
                className={`px-5 py-2 rounded-xl text-sm font-medium transition-all ${
                  mode === 'text'
                    ? 'bg-primary-500/20 text-primary-300'
                    : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                <Sparkles className="w-4 h-4 inline mr-1.5" />
                Text to Video
              </button>
              <button
                onClick={() => setMode('image')}
                className={`px-5 py-2 rounded-xl text-sm font-medium transition-all ${
                  mode === 'image'
                    ? 'bg-primary-500/20 text-primary-300'
                    : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                <ImageIcon className="w-4 h-4 inline mr-1.5" />
                Image to Video
              </button>
            </div>

            {/* Text prompt */}
            {mode === 'text' && (
              <div className="p-6 rounded-2xl glass">
                <div className="flex items-center gap-2 mb-4">
                  <Sparkles className="w-5 h-5 text-primary-400" />
                  <h2 className="text-lg font-semibold">Video Prompt</h2>
                </div>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe the video you want — scene, motion, lighting, mood..."
                  className="input-field min-h-[120px] resize-none"
                  rows={4}
                />
              </div>
            )}

            {/* Image upload */}
            {mode === 'image' && (
              <div className="p-6 rounded-2xl glass">
                <div className="flex items-center gap-2 mb-4">
                  <Upload className="w-5 h-5 text-primary-400" />
                  <h2 className="text-lg font-semibold">Reference Image</h2>
                </div>
                <FileUpload
                  accept="image/*"
                  maxSize={20}
                  label=""
                  description="Upload an image to animate into video"
                  value={imageRef}
                  onChange={(f) => setImageRef(f as File | null)}
                />
                {imageRef && (
                  <div className="mt-4">
                    <textarea
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder="Optional: describe motion, camera movement, effects..."
                      className="input-field min-h-[80px] resize-none text-sm"
                      rows={2}
                    />
                  </div>
                )}
              </div>
            )}

            {/* Settings */}
            <div className="p-6 rounded-2xl glass">
              <div className="flex items-center gap-2 mb-4">
                <Settings className="w-5 h-5 text-primary-400" />
                <h2 className="text-lg font-semibold">Video Settings</h2>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <ModelSelector
                  label="Model"
                  models={[
                    { id: 'runway-gen3', name: 'Runway Gen-3', description: 'Best quality', icon: Video, badge: 'Popular', popular: true },
                    { id: 'pika-2', name: 'Pika 2.0', description: 'Fast generation', icon: Video },
                    { id: 'stable-video', name: 'Stable Video', description: 'Image-to-video', icon: Video },
                  ]}
                />

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Duration</label>
                  <div className="grid grid-cols-4 gap-2">
                    {videoLengths.map((v) => (
                      <button
                        key={v.id}
                        onClick={() => setLength(v.id)}
                        className={`px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${
                          length === v.id
                            ? 'bg-primary-500/20 text-primary-300 border border-primary-500/30'
                            : 'bg-gray-800/50 text-gray-400 border border-gray-700 hover:border-gray-600'
                        }`}
                      >
                        {v.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Generate */}
            <button
              onClick={handleGenerate}
              disabled={(mode === 'text' && !prompt.trim()) || (mode === 'image' && !imageRef) || isGenerating}
              className="btn-primary w-full flex items-center justify-center gap-2 !py-4 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  Generating Video...
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  Generate Video
                </>
              )}
            </button>

            {isGenerating && (
              <div className="p-8 rounded-2xl glass flex flex-col items-center gap-3">
                <LoadingSpinner size="lg" text="Creating your video..." />
                <p className="text-xs text-gray-600">This usually takes 30-90 seconds</p>
              </div>
            )}

            {/* Results */}
            {results.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold">Recent Videos</h2>
                  <span className="text-sm text-gray-500">{results.length} videos</span>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  {results.map((item) => (
                    <div key={item.id} className="rounded-2xl overflow-hidden glass group">
                      {item.thumbnail_url ? (
                        <div className="aspect-video relative overflow-hidden">
                          <img
                            src={item.thumbnail_url}
                            alt={item.prompt}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-12 h-12 rounded-full bg-black/50 backdrop-blur flex items-center justify-center">
                              <Video className="w-5 h-5 text-white" />
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="aspect-video flex items-center justify-center bg-gray-800">
                          <RefreshCw className="w-8 h-8 text-primary-400 animate-spin" />
                        </div>
                      )}
                      <div className="p-4">
                        <p className="text-sm text-gray-300 line-clamp-2">{item.prompt}</p>
                        <div className="flex items-center gap-1.5 mt-2 text-xs text-gray-600">
                          <Clock className="w-3 h-3" />
                          {new Date(item.created_at).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right info */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-4">
              <div className="p-6 rounded-2xl glass">
                <h3 className="font-semibold mb-3">Tips</h3>
                <ul className="space-y-2 text-sm text-gray-400">
                  <li className="flex items-start gap-2">
                    <span className="text-primary-400 mt-1">•</span>
                    Describe camera movement for cinematic results
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary-400 mt-1">•</span>
                    Image-to-video works best with clear subjects
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary-400 mt-1">•</span>
                    Shorter videos have better quality
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary-400 mt-1">•</span>
                    Add motion cues to your prompt
                  </li>
                </ul>
              </div>
              <div className="p-6 rounded-2xl glass">
                <h3 className="font-semibold mb-3">Credit Cost</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">15s</span>
                    <span className="text-accent-400">5 credits</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">30s</span>
                    <span className="text-accent-400">10 credits</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">60s</span>
                    <span className="text-accent-400">20 credits</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">120s</span>
                    <span className="text-accent-400">40 credits</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
