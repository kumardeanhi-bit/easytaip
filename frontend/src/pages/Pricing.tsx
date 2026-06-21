import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, X, Sparkles, Zap, Users, Building2, ArrowRight } from 'lucide-react';

const plans = [
  {
    name: 'Free',
    desc: 'Perfect for getting started',
    price: { monthly: '$0', yearly: '$0' },
    credits: { monthly: 50, yearly: 600 },
    popular: false,
    features: [
      { text: '50 credits / mo', included: true },
      { text: 'Image generation', included: true },
      { text: 'Video generation', included: false },
      { text: 'AI Influencer Studio', included: false },
      { text: 'Motion capture', included: false },
      { text: 'HD export', included: false },
      { text: 'API access', included: false },
      { text: 'Priority support', included: false },
    ],
    cta: 'Get Started',
    link: '/register',
  },
  {
    name: 'Creator',
    desc: 'For content creators',
    price: { monthly: '$19', yearly: '$190' },
    credits: { monthly: 500, yearly: 6000 },
    popular: true,
    features: [
      { text: '500 credits / mo', included: true },
      { text: 'Image generation', included: true },
      { text: 'Video generation', included: true },
      { text: 'AI Influencer Studio', included: true },
      { text: 'Motion capture', included: false },
      { text: 'HD export', included: true },
      { text: 'API access', included: false },
      { text: 'Priority support', included: false },
    ],
    cta: 'Start Free Trial',
    link: '/register',
  },
  {
    name: 'Pro',
    desc: 'For professionals & studios',
    price: { monthly: '$49', yearly: '$490' },
    credits: { monthly: 2000, yearly: 24000 },
    popular: false,
    features: [
      { text: '2,000 credits / mo', included: true },
      { text: 'Image generation', included: true },
      { text: 'Video generation', included: true },
      { text: 'AI Influencer Studio', included: true },
      { text: 'Motion capture', included: true },
      { text: '4K export', included: true },
      { text: 'API access', included: true },
      { text: 'Priority support', included: true },
    ],
    cta: 'Subscribe',
    link: '/register',
  },
  {
    name: 'Enterprise',
    desc: 'For large teams & businesses',
    price: { monthly: 'Custom', yearly: 'Custom' },
    credits: { monthly: -1, yearly: -1 },
    popular: false,
    features: [
      { text: 'Unlimited credits', included: true },
      { text: 'Everything in Pro', included: true },
      { text: 'Custom models', included: true },
      { text: 'Dedicated support', included: true },
      { text: 'SLA guarantee', included: true },
      { text: 'On-premise option', included: true },
      { text: 'Team management', included: true },
      { text: 'Custom integration', included: true },
    ],
    cta: 'Contact Us',
    link: '#',
  },
];

const comparisons = [
  { feature: 'Image Generation', free: true, creator: true, pro: true, enterprise: true },
  { feature: 'Video Generation', free: false, creator: true, pro: true, enterprise: true },
  { feature: 'AI Influencer Studio', free: false, creator: true, pro: true, enterprise: true },
  { feature: 'Motion Capture', free: false, creator: false, pro: true, enterprise: true },
  { feature: 'Max Resolution', free: '1080p', creator: '4K', pro: '4K', enterprise: '8K' },
  { feature: 'API Access', free: false, creator: false, pro: true, enterprise: true },
  { feature: 'Priority Support', free: false, creator: false, pro: true, enterprise: true },
  { feature: 'Custom Models', free: false, creator: false, pro: false, enterprise: true },
  { feature: 'Team Seats', free: '1', creator: '1', pro: '3', enterprise: 'Unlimited' },
];

export default function Pricing() {
  const [isYearly, setIsYearly] = useState(false);

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass border border-accent-500/20 mb-6"
          >
            <Sparkles className="w-4 h-4 text-accent-400" />
            <span className="text-sm text-accent-300">Simple, transparent pricing</span>
          </motion.div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Choose your <span className="gradient-text">plan</span>
          </h1>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Start free, upgrade when you need more. All plans include access to our core AI models.
          </p>

          {/* Toggle */}
          <div className="flex items-center justify-center gap-4 mt-8">
            <span className={`text-sm ${!isYearly ? 'text-gray-200' : 'text-gray-500'}`}>Monthly</span>
            <button
              onClick={() => setIsYearly(!isYearly)}
              className={`relative w-14 h-7 rounded-full transition-colors ${
                isYearly ? 'bg-primary-500' : 'bg-gray-700'
              }`}
            >
              <motion.div
                animate={{ x: isYearly ? 28 : 2 }}
                className="absolute top-1 w-5 h-5 rounded-full bg-white"
              />
            </button>
            <span className={`text-sm ${isYearly ? 'text-gray-200' : 'text-gray-500'}`}>
              Yearly
              <span className="ml-1.5 text-xs text-accent-400 font-medium">Save 20%</span>
            </span>
          </div>
        </div>

        {/* Pricing cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`relative p-6 rounded-2xl ${
                plan.popular
                  ? 'bg-gradient-to-b from-primary-500/10 to-accent-500/5 border-2 border-primary-500/40'
                  : 'glass'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-primary-500 to-accent-500 text-xs font-semibold">
                  Most Popular
                </div>
              )}

              <div className="mb-6">
                <div className="flex items-center gap-2 mb-1">
                  {plan.name === 'Free' && <Sparkles className="w-4 h-4 text-gray-400" />}
                  {plan.name === 'Creator' && <Zap className="w-4 h-4 text-yellow-400" />}
                  {plan.name === 'Pro' && <Users className="w-4 h-4 text-primary-400" />}
                  {plan.name === 'Enterprise' && <Building2 className="w-4 h-4 text-accent-400" />}
                  <h3 className="text-lg font-bold">{plan.name}</h3>
                </div>
                <p className="text-sm text-gray-500 mt-1">{plan.desc}</p>
              </div>

              <div className="mb-6">
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold">
                    {isYearly ? plan.price.yearly : plan.price.monthly}
                  </span>
                  {plan.price.monthly !== 'Custom' && (
                    <span className="text-gray-500 text-sm">/{isYearly ? 'yr' : 'mo'}</span>
                  )}
                </div>
                {plan.credits.monthly > 0 && (
                  <p className="text-sm text-gray-500 mt-1">
                    {isYearly ? plan.credits.yearly : plan.credits.monthly} credits
                  </p>
                )}
                {plan.credits.monthly === -1 && (
                  <p className="text-sm text-accent-400 mt-1">Unlimited credits</p>
                )}
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features.map((feat) => (
                  <li key={feat.text} className="flex items-center gap-3 text-sm">
                    {feat.included ? (
                      <Check className="w-4 h-4 text-accent-500 flex-shrink-0" />
                    ) : (
                      <X className="w-4 h-4 text-gray-600 flex-shrink-0" />
                    )}
                    <span className={feat.included ? 'text-gray-300' : 'text-gray-600'}>
                      {feat.text}
                    </span>
                  </li>
                ))}
              </ul>

              <Link
                to={plan.link}
                className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm transition-all ${
                  plan.popular
                    ? 'bg-gradient-to-r from-primary-600 to-accent-600 text-white hover:opacity-90'
                    : 'glass hover:bg-white/10'
                }`}
              >
                {plan.cta}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Comparison table */}
        <div className="p-6 rounded-2xl glass">
          <h2 className="text-xl font-bold mb-6 text-center">Full Feature Comparison</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="text-left py-3 pr-4 font-medium text-gray-400">Feature</th>
                  <th className="py-3 px-4 font-medium text-gray-300">Free</th>
                  <th className="py-3 px-4 font-medium text-gray-300">Creator</th>
                  <th className="py-3 px-4 font-medium text-gray-300">Pro</th>
                  <th className="py-3 px-4 font-medium text-gray-300">Enterprise</th>
                </tr>
              </thead>
              <tbody>
                {comparisons.map((row, i) => (
                  <tr key={row.feature} className={i % 2 === 0 ? 'bg-white/[0.02]' : ''}>
                    <td className="py-3 pr-4 text-gray-300">{row.feature}</td>
                    {(['free', 'creator', 'pro', 'enterprise'] as const).map((tier) => (
                      <td key={tier} className="py-3 px-4">
                        {typeof row[tier] === 'boolean' ? (
                          row[tier] ? (
                            <Check className="w-4 h-4 text-accent-500" />
                          ) : (
                            <X className="w-4 h-4 text-gray-600" />
                          )
                        ) : (
                          <span className="text-gray-400">{row[tier] as string}</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* FAQ hint */}
        <div className="mt-12 text-center">
          <p className="text-gray-500 mb-4">Have questions about our plans?</p>
          <Link to="#" className="text-primary-400 hover:text-primary-300 transition-colors font-medium">
            Check our FAQ &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}
