import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles,
  User,
  Palette,
  Shirt,
  Type,
  Send,
  History,
  RefreshCw,
  Download,
  Trash2,
} from 'lucide-react';
import FileUpload from '../components/FileUpload';
import ModelSelector from '../components/ModelSelector';
import LoadingSpinner from '../components/LoadingSpinner';
import GenerationCard from '../components/GenerationCard';

const mockHistory = [
  {
    id: '1',
    type: 'influencer' as const,
    prompt: 'Professional female CEO in modern office, confident pose, business attire',
    status: 'completed' as const,
    thumbnail_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400',
    created_at: new Date(Date.now() - 3600000).toISOString(),
    output_url: '#',
  },
  {
    id: '2',
    type: 'influencer' as const,
    prompt: 'Male fitness influencer, athletic build, outdoor setting, workout clothes',
    status: 'completed' as const,
    thumbnail_url: 'https://images.unsplash.com/photo-1567013127542-490d757e51fc?w=400',
    created_at: new Date(Date.now() - 7200000).toISOString(),
    output_url: '#',
  },
  {
    id: '3',
    type: 'influencer' as const,
    prompt: 'Fashion model, street style, urban background',
    status: 'processing' as const,
    created_at: new Date(Date.now() - 600000).toISOString(),
  },
];

const appearanceOptions = [
  { id: 'realistic', label: 'Realistic' },
  { id: 'stylized', label: 'Stylized' },
  { id: 'anime', label: 'Anime' },
  { id: 'cinematic', label: 'Cinematic' },
];

const styleOptions = [
  { id: 'casual', label: 'Casual' },
  { id: 'formal', label: 'Formal' },
  { id: 'sporty', label: 'Sporty' },
  { id: 'fashion', label: 'Fashion' },
];

export default function Studio() {
  const [faceRef, setFaceRef] = useState<File | null>(null);
  const [appearance, setAppearance] = useState('realistic');
  const [style, setStyle] = useState('casual');
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState<'create' | 'history'>('create');

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    // Simulate generation
    await new Promise((r) => setTimeout(r, 3000));
    setIsGenerating(false);
  };

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">AI Influencer Studio</h1>
            <p className="text-gray-400 mt-1">Create and customize virtual influencers</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('create')}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'create'
                  ? 'bg-primary-500/20 text-primary-300 border border-primary-500/30'
                  : 'glass text-gray-400 hover:text-gray-200'
              }`}
            >
              <Sparkles className="w-4 h-4 inline mr-1.5" />
              Create
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'history'
                  ? 'bg-primary-500/20 text-primary-300 border border-primary-500/30'
                  : 'glass text-gray-400 hover:text-gray-200'
              }`}
            >
              <History className="w-4 h-4 inline mr-1.5" />
              History
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Panel - Inputs */}
          <div className="lg:col-span-2 space-y-6">
            {activeTab === 'create' ? (
              <>
                {/* Face Reference */}
                <div className="p-6 rounded-2xl glass">
                  <div className="flex items-center gap-2 mb-4">
                    <User className="w-5 h-5 text-primary-400" />
                    <h2 className="text-lg font-semibold">Face Reference</h2>
                  </div>
                  <FileUpload
                    accept="image/*"
                    maxSize={10}
                    label=""
                    description="Upload a face photo for consistent character generation"
                    value={faceRef}
                    onChange={(f) => setFaceRef(f as File | null)}
                  />
                </div>

                {/* Character Customization */}
                <div className="p-6 rounded-2xl glass">
                  <div className="flex items-center gap-2 mb-6">
                    <Palette className="w-5 h-5 text-primary-400" />
                    <h2 className="text-lg font-semibold">Character Customization</h2>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-6">
                    {/* Appearance */}
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-3">
                        <Palette className="w-4 h-4 inline mr-1.5" />
                        Appearance
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {appearanceOptions.map((opt) => (
                          <button
                            key={opt.id}
                            onClick={() => setAppearance(opt.id)}
                            className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                              appearance === opt.id
                                ? 'bg-primary-500/20 text-primary-300 border border-primary-500/30'
                                : 'bg-gray-800/50 text-gray-400 border border-gray-700 hover:border-gray-600'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Style */}
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-3">
                        <Shirt className="w-4 h-4 inline mr-1.5" />
                        Style / Outfit
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {styleOptions.map((opt) => (
                          <button
                            key={opt.id}
                            onClick={() => setStyle(opt.id)}
                            className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                              style === opt.id
                                ? 'bg-primary-500/20 text-primary-300 border border-primary-500/30'
                                : 'bg-gray-800/50 text-gray-400 border border-gray-700 hover:border-gray-600'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Model Select */}
                <ModelSelector
                  label="Generation Model"
                  models={[
                    { id: 'flux-pro', name: 'Flux Pro', description: 'High-quality, photorealistic', icon: Sparkles, badge: 'Popular', popular: true },
                    { id: 'stable-diffusion-xl', name: 'Stable Diffusion XL', description: 'Versatile, creative', icon: Sparkles },
                    { id: 'midjourney', name: 'Midjourney', description: 'Artistic, stylized', icon: Sparkles },
                  ]}
                />

                {/* Prompt */}
                <div className="p-6 rounded-2xl glass">
                  <div className="flex items-center gap-2 mb-4">
                    <Type className="w-5 h-5 text-primary-400" />
                    <h2 className="text-lg font-semibold">Script / Description</h2>
                  </div>
                  <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Describe your influencer — pose, expression, background, lighting, camera angle..."
                    className="input-field min-h-[120px] resize-none"
                    rows={4}
                  />
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-xs text-gray-600">
                      Be specific for best results
                    </span>
                    <button
                      onClick={handleGenerate}
                      disabled={!prompt.trim() || isGenerating}
                      className="btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isGenerating ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          Generate
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Generating overlay */}
                {isGenerating && (
                  <div className="p-8 rounded-2xl glass flex flex-col items-center gap-4">
                    <LoadingSpinner size="lg" text="AI is creating your influencer..." />
                    <p className="text-xs text-gray-600">
                      This usually takes 15-30 seconds
                    </p>
                  </div>
                )}
              </>
            ) : (
              /* History Tab */
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-400">{mockHistory.length} generations</p>
                  <button className="text-sm text-primary-400 hover:text-primary-300 transition-colors">
                    Clear All
                  </button>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  {mockHistory.map((item) => (
                    <GenerationCard
                      key={item.id}
                      item={item}
                      onDelete={(id) => console.log('Delete', id)}
                      onDownload={(url) => console.log('Download', url)}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Panel - Preview */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 p-6 rounded-2xl glass">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary-400" />
                Preview
              </h2>

              <div className="aspect-[3/4] rounded-xl bg-gray-800/80 border border-gray-700 flex items-center justify-center overflow-hidden">
                {faceRef ? (
                  <div className="relative w-full h-full">
                    <img
                      src={URL.createObjectURL(faceRef)}
                      alt="Reference"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-gray-950/80 via-transparent to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4">
                      <span className="text-xs text-gray-400 bg-gray-900/80 px-2 py-1 rounded">
                        Reference loaded
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="text-center p-6">
                    <div className="w-16 h-16 rounded-2xl bg-gray-700/50 flex items-center justify-center mx-auto mb-3">
                      <User className="w-8 h-8 text-gray-600" />
                    </div>
                    <p className="text-sm text-gray-500">Preview will appear here</p>
                    <p className="text-xs text-gray-600 mt-1">Upload a face reference or generate to see results</p>
                  </div>
                )}
              </div>

              {/* Quick actions */}
              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between p-3 rounded-xl bg-gray-800/50">
                  <span className="text-sm text-gray-400">Style</span>
                  <span className="text-sm text-gray-200 capitalize">{style}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-gray-800/50">
                  <span className="text-sm text-gray-400">Appearance</span>
                  <span className="text-sm text-gray-200 capitalize">{appearance}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-gray-800/50">
                  <span className="text-sm text-gray-400">Face Ref</span>
                  <span className="text-sm text-gray-200">{faceRef ? 'Uploaded' : 'None'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
