import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Image,
  Send,
  RefreshCw,
  Download,
  Trash2,
  Sliders,
  X,
  Sparkles,
} from 'lucide-react';
import ModelSelector from '../components/ModelSelector';
import LoadingSpinner from '../components/LoadingSpinner';
import GenerationCard from '../components/GenerationCard';

const aspectRatios = [
  { id: '1:1', label: 'Square 1:1' },
  { id: '16:9', label: 'Landscape 16:9' },
  { id: '9:16', label: 'Portrait 9:16' },
  { id: '4:3', label: 'Standard 4:3' },
  { id: '3:2', label: 'Photo 3:2' },
];

const stylePresets = [
  { id: 'none', label: 'None' },
  { id: 'photorealistic', label: 'Photorealistic' },
  { id: 'cinematic', label: 'Cinematic' },
  { id: 'anime', label: 'Anime' },
  { id: 'oil-painting', label: 'Oil Painting' },
  { id: '3d-render', label: '3D Render' },
  { id: 'sketch', label: 'Sketch' },
  { id: 'pixel-art', label: 'Pixel Art' },
];

const mockResults = [
  {
    id: 'img1',
    type: 'image' as const,
    prompt: 'A serene mountain lake at sunset, cinematic lighting, photorealistic',
    status: 'completed' as const,
    thumbnail_url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400',
    output_url: '#',
    created_at: new Date(Date.now() - 1800000).toISOString(),
  },
  {
    id: 'img2',
    type: 'image' as const,
    prompt: 'Futuristic cityscape with neon lights, cyberpunk aesthetic',
    status: 'completed' as const,
    thumbnail_url: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=400',
    output_url: '#',
    created_at: new Date(Date.now() - 3600000).toISOString(),
  },
];

export default function ImageGen() {
  const [prompt, setPrompt] = useState('');
  const [negativePrompt, setNegativePrompt] = useState('');
  const [ratio, setRatio] = useState('16:9');
  const [style, setStyle] = useState('none');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [results, setResults] = useState(mockResults);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    await new Promise((r) => setTimeout(r, 3000));
    setIsGenerating(false);
    // Add mock result
    setResults((prev) => [
      {
        id: `img-${Date.now()}`,
        type: 'image',
        prompt,
        status: 'completed',
        thumbnail_url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400',
        output_url: '#',
        created_at: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Image Generation</h1>
          <p className="text-gray-400 mt-1">Turn text into stunning images with AI</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left - Input */}
          <div className="lg:col-span-2 space-y-6">
            {/* Prompt */}
            <div className="p-6 rounded-2xl glass">
              <div className="flex items-center gap-2 mb-4">
                <Image className="w-5 h-5 text-primary-400" />
                <h2 className="text-lg font-semibold">Prompt</h2>
              </div>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe the image you want to create in detail..."
                className="input-field min-h-[100px] resize-none"
                rows={3}
              />
            </div>

            {/* Settings */}
            <div className="p-6 rounded-2xl glass">
              <button
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="flex items-center gap-2 text-gray-300 hover:text-gray-200 transition-colors mb-4"
              >
                <Sliders className="w-4 h-4" />
                <span className="text-sm font-medium">Advanced Settings</span>
                <motion.div animate={{ rotate: showAdvanced ? 180 : 0 }}>
                  <RefreshCw className="w-3 h-3 text-gray-600" />
                </motion.div>
              </button>

              <div className="grid sm:grid-cols-2 gap-4">
                <ModelSelector
                  label="Model"
                  models={[
                    { id: 'flux-pro', name: 'Flux Pro', description: 'High-quality', icon: Sparkles, badge: 'Popular', popular: true },
                    { id: 'stable-diffusion-xl', name: 'Stable Diffusion XL', description: 'Versatile', icon: Sparkles },
                    { id: 'dalle-3', name: 'DALL·E 3', description: 'Best for text', icon: Sparkles },
                  ]}
                />

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Aspect Ratio</label>
                  <div className="grid grid-cols-2 gap-2">
                    {aspectRatios.slice(0, 4).map((r) => (
                      <button
                        key={r.id}
                        onClick={() => setRatio(r.id)}
                        className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                          ratio === r.id
                            ? 'bg-primary-500/20 text-primary-300 border border-primary-500/30'
                            : 'bg-gray-800/50 text-gray-400 border border-gray-700 hover:border-gray-600'
                        }`}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {showAdvanced && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="mt-4 space-y-4 pt-4 border-t border-white/5"
                >
                  {/* Style */}
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Style Preset</label>
                    <div className="flex flex-wrap gap-2">
                      {stylePresets.map((s) => (
                        <button
                          key={s.id}
                          onClick={() => setStyle(s.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                            style === s.id
                              ? 'bg-accent-500/20 text-accent-300 border border-accent-500/30'
                              : 'bg-gray-800/50 text-gray-400 border border-gray-700 hover:border-gray-600'
                          }`}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Negative prompt */}
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Negative Prompt
                      <span className="text-gray-600 font-normal ml-1">(what to avoid)</span>
                    </label>
                    <textarea
                      value={negativePrompt}
                      onChange={(e) => setNegativePrompt(e.target.value)}
                      placeholder="blurry, low quality, distorted..."
                      className="input-field min-h-[60px] resize-none text-sm"
                      rows={2}
                    />
                  </div>
                </motion.div>
              )}
            </div>

            {/* Generate button */}
            <button
              onClick={handleGenerate}
              disabled={!prompt.trim() || isGenerating}
              className="btn-primary w-full flex items-center justify-center gap-2 !py-4 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  Generate Image
                </>
              )}
            </button>

            {isGenerating && (
              <div className="p-8 rounded-2xl glass flex flex-col items-center gap-3">
                <LoadingSpinner size="lg" text="Creating your image..." />
              </div>
            )}

            {/* Results */}
            {results.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold">Results</h2>
                  <span className="text-sm text-gray-500">{results.length} images</span>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  {results.map((item) => (
                    <GenerationCard
                      key={item.id}
                      item={item}
                      onDelete={(id) => setResults((prev) => prev.filter((r) => r.id !== id))}
                      onDownload={(url) => window.open(url, '_blank')}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right - Info */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-4">
              <div className="p-6 rounded-2xl glass">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary-400" />
                  Tips
                </h3>
                <ul className="space-y-2 text-sm text-gray-400">
                  <li className="flex items-start gap-2">
                    <span className="text-primary-400 mt-1">•</span>
                    Be specific about style, lighting, and mood
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary-400 mt-1">•</span>
                    Use negative prompt to avoid unwanted elements
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary-400 mt-1">•</span>
                    Experiment with different aspect ratios
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary-400 mt-1">•</span>
                    Generate multiple variations for best results
                  </li>
                </ul>
              </div>

              <div className="p-6 rounded-2xl glass">
                <h3 className="font-semibold mb-3">Credits</h3>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-400">Per generation</span>
                  <span className="text-sm font-medium text-accent-400">2 credits</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-400">Available</span>
                  <span className="text-sm font-medium">150 credits</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
