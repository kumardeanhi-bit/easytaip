import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Check, Sparkles, Cpu } from 'lucide-react';

export interface ModelOption {
  id: string;
  name: string;
  description: string;
  icon?: React.ElementType;
  badge?: string;
  popular?: boolean;
}

interface ModelSelectorProps {
  models: ModelOption[];
  value?: string;
  onChange?: (modelId: string) => void;
  label?: string;
}

const defaultModels: ModelOption[] = [
  {
    id: 'flux-pro',
    name: 'Flux Pro',
    description: 'High-quality, photorealistic',
    icon: Sparkles,
    badge: 'Popular',
    popular: true,
  },
  {
    id: 'stable-diffusion-xl',
    name: 'Stable Diffusion XL',
    description: 'Versatile, creative',
    icon: Cpu,
  },
  {
    id: 'dalle-3',
    name: 'DALL·E 3',
    description: 'Best for text & complex scenes',
    icon: Sparkles,
  },
  {
    id: 'midjourney',
    name: 'Midjourney',
    description: 'Artistic, stylized',
    icon: Cpu,
  },
];

export default function ModelSelector({
  models = defaultModels,
  value,
  onChange,
  label = 'Model',
}: ModelSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [internalValue, setInternalValue] = useState(models[0].id);
  const selected = models.find((m) => m.id === (value || internalValue)) || models[0];

  return (
    <div className="relative">
      <label className="block text-sm font-medium text-gray-300 mb-2">{label}</label>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl glass hover:bg-white/[0.08] transition-all duration-200 text-left"
      >
        {selected.icon && <selected.icon className="w-5 h-5 text-primary-400 flex-shrink-0" />}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-200">{selected.name}</p>
          <p className="text-xs text-gray-500">{selected.description}</p>
        </div>
        {selected.popular && (
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-accent-500/20 text-accent-400">
            Popular
          </span>
        )}
        <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              transition={{ duration: 0.15 }}
              className="absolute left-0 right-0 mt-2 z-20 glass rounded-xl border border-white/10 shadow-xl overflow-hidden"
            >
              {models.map((model, index) => {
                const isSelected = (value || models[0].id) === model.id;
                return (
                  <button
                    key={model.id}
                    onClick={() => {
                      onChange?.(model.id);
                      setInternalValue(model.id);
                      setIsOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors duration-150
                      ${index !== models.length - 1 ? 'border-b border-white/5' : ''}
                      ${isSelected ? 'bg-primary-500/10' : 'hover:bg-white/5'}`}
                  >
                    {model.icon && <model.icon className="w-5 h-5 text-primary-400 flex-shrink-0" />}
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium ${isSelected ? 'text-primary-300' : 'text-gray-200'}`}>
                        {model.name}
                      </p>
                      <p className="text-xs text-gray-500">{model.description}</p>
                    </div>
                    {model.badge && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-accent-500/20 text-accent-400">
                        {model.badge}
                      </span>
                    )}
                    {isSelected && (
                      <Check className="w-4 h-4 text-primary-400 flex-shrink-0" />
                    )}
                  </button>
                );
              })}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
