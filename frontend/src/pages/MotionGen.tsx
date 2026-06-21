import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Camera,
  Upload,
  Send,
  RefreshCw,
  Video,
  User,
  Bone,
  Sparkles,
  Clock,
  Check,
  FileText,
} from 'lucide-react';
import FileUpload from '../components/FileUpload';
import LoadingSpinner from '../components/LoadingSpinner';

const captureTypes = [
  { id: 'full-body', label: 'Full Body', desc: 'Complete skeletal tracking' },
  { id: 'upper-body', label: 'Upper Body', desc: 'Torso and arms only' },
  { id: 'facial', label: 'Facial', desc: 'Expression capture only' },
  { id: 'hand', label: 'Hand Gestures', desc: 'Detailed hand tracking' },
];

const mockResults = [
  {
    id: 'mocap1',
    type: 'motion' as const,
    prompt: 'Walking cycle, natural gait, arms swinging',
    status: 'completed' as const,
    thumbnail_url: 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=400',
    created_at: new Date(Date.now() - 7200000).toISOString(),
    output_url: '#',
  },
  {
    id: 'mocap2',
    type: 'motion' as const,
    prompt: 'Dance routine, hip-hop style',
    status: 'completed' as const,
    created_at: new Date(Date.now() - 14400000).toISOString(),
  },
];

export default function MotionGen() {
  const [refVideo, setRefVideo] = useState<File | null>(null);
  const [captureType, setCaptureType] = useState('full-body');
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [results, setResults] = useState(mockResults);
  const [activeStep, setActiveStep] = useState(0);

  const handleGenerate = async () => {
    if (!refVideo) return;
    setIsGenerating(true);
    setActiveStep(0);
    // Simulate step-by-step progress
    for (let i = 0; i < 4; i++) {
      await new Promise((r) => setTimeout(r, 1500));
      setActiveStep(i + 1);
    }
    setIsGenerating(false);
    setResults((prev) => [
      {
        id: `motion-${Date.now()}`,
        type: 'motion',
        prompt: prompt || 'Motion capture from video',
        status: 'completed',
        thumbnail_url: 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=400',
        created_at: new Date().toISOString(),
        output_url: '#',
      },
      ...prev,
    ]);
  };

  const processingSteps = [
    'Analyzing reference video...',
    'Detecting skeletal structure...',
    'Tracking movement frames...',
    'Generating motion data...',
  ];

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Motion Capture</h1>
          <p className="text-gray-400 mt-1">Extract motion data from reference videos</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left */}
          <div className="lg:col-span-2 space-y-6">
            {/* Upload */}
            <div className="p-6 rounded-2xl glass">
              <div className="flex items-center gap-2 mb-4">
                <Camera className="w-5 h-5 text-primary-400" />
                <h2 className="text-lg font-semibold">Reference Video</h2>
              </div>
              <FileUpload
                accept="video/*"
                maxSize={200}
                label=""
                description="Upload a reference video for motion capture"
                value={refVideo}
                onChange={(f) => setRefVideo(f as File | null)}
              />
              {refVideo && (
                <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                  <Check className="w-3 h-3 text-accent-500" />
                  Video loaded — ready to capture
                </p>
              )}
            </div>

            {/* Capture type */}
            <div className="p-6 rounded-2xl glass">
              <div className="flex items-center gap-2 mb-4">
                <Bone className="w-5 h-5 text-primary-400" />
                <h2 className="text-lg font-semibold">Capture Type</h2>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {captureTypes.map((ct) => (
                  <button
                    key={ct.id}
                    onClick={() => setCaptureType(ct.id)}
                    className={`p-4 rounded-xl text-left transition-all ${
                      captureType === ct.id
                        ? 'bg-primary-500/20 border border-primary-500/30'
                        : 'bg-gray-800/50 border border-gray-700 hover:border-gray-600'
                    }`}
                  >
                    <p className={`text-sm font-medium ${captureType === ct.id ? 'text-primary-300' : 'text-gray-200'}`}>
                      {ct.label}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">{ct.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Description */}
            <div className="p-6 rounded-2xl glass">
              <div className="flex items-center gap-2 mb-4">
                <FileText className="w-5 h-5 text-primary-400" />
                <h2 className="text-lg font-semibold">Description (Optional)</h2>
              </div>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe the movement, context, or any special requirements..."
                className="input-field min-h-[80px] resize-none"
                rows={3}
              />
            </div>

            {/* Generate */}
            <button
              onClick={handleGenerate}
              disabled={!refVideo || isGenerating}
              className="btn-primary w-full flex items-center justify-center gap-2 !py-4 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  Start Motion Capture
                </>
              )}
            </button>

            {/* Progress */}
            {isGenerating && (
              <div className="p-6 rounded-2xl glass">
                <LoadingSpinner size="md" text={processingSteps[Math.min(activeStep, processingSteps.length - 1)]} />
                <div className="mt-6 space-y-3">
                  {processingSteps.map((step, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${
                        i < activeStep
                          ? 'bg-accent-500/20 text-accent-400'
                          : i === activeStep
                          ? 'bg-primary-500/20 text-primary-400'
                          : 'bg-gray-800 text-gray-600'
                      }`}>
                        {i < activeStep ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <span className="text-[10px] font-bold">{i + 1}</span>
                        )}
                      </div>
                      <span className={`text-sm transition-colors ${
                        i < activeStep
                          ? 'text-gray-400'
                          : i === activeStep
                          ? 'text-primary-300'
                          : 'text-gray-600'
                      }`}>
                        {step}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Results */}
            {results.length > 0 && !isGenerating && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold">Motion Captures</h2>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  {results.map((item) => (
                    <div key={item.id} className="rounded-2xl overflow-hidden glass group">
                      {item.thumbnail_url && (
                        <div className="aspect-video relative overflow-hidden">
                          <img
                            src={item.thumbnail_url}
                            alt={item.prompt}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="p-4">
                        <div className="flex items-center gap-2 mb-1">
                          <Bone className="w-3.5 h-3.5 text-primary-400" />
                          <span className="text-xs text-gray-500">Motion Data</span>
                        </div>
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
                <h3 className="font-semibold mb-3">Requirements</h3>
                <ul className="space-y-3 text-sm text-gray-400">
                  <li className="flex items-start gap-2">
                    <Video className="w-4 h-4 text-primary-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-gray-300">Clear subject</p>
                      <p className="text-xs">Well-lit, unobstructed view</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-2">
                    <Camera className="w-4 h-4 text-primary-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-gray-300">Stable camera</p>
                      <p className="text-xs">Tripod or steady handheld</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-2">
                    <User className="w-4 h-4 text-primary-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-gray-300">Full body visible</p>
                      <p className="text-xs">For full-body capture type</p>
                    </div>
                  </li>
                </ul>
              </div>

              <div className="p-6 rounded-2xl glass">
                <h3 className="font-semibold mb-3">Output</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">FBX</span>
                    <span className="text-accent-400">✓</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">BVH</span>
                    <span className="text-accent-400">✓</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">GLTF</span>
                    <span className="text-accent-400">✓</span>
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
