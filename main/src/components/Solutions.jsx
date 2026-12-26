import React from 'react'
import { motion } from 'framer-motion'
import {
  TrendingUp,
  ShieldCheck,
  HeartPulse,
  Landmark,
  GraduationCap,
  Umbrella,
  Wallet,
  PiggyBank,
  PieChart,
  CheckCircle2,
  Vault,
  Building2,
  Layers,
  ArrowRight
} from 'lucide-react'
import { useLanguage } from '../i18n/useLanguage'

const solutions = [
  {
    badge: 'Wealth Creation',
    title: 'Mutual Funds (SIP)',
    description: 'Start with diversified equity index/active funds. Align each SIP to a specific goal—education, house, or retirement.',
    icon: TrendingUp,
    color: 'bg-primary-500',
    features: [
      'Automate monthly investing',
      'Step up your SIP as your income grows',
      'Use debt/hybrid for short horizons'
    ]
  },
  {
    badge: 'Specialized Strategies',
    title: 'Specialized Investment Funds (SIF)',
    description: 'SEBI-regulated strategies between mutual funds and PMS — equity long-short, specialised debt and hybrid — for investors ready for ₹10 lakh+.',
    icon: Layers,
    color: 'bg-sky-500',
    features: [
      '₹10 lakh minimum per PAN, across strategies',
      'Directory of 20+ AMC SIF offerings',
      'Check ISID, liquidity & risk band first'
    ],
    link: { text: 'More about SIF', url: '/sif' }
  },
  {
    badge: 'Protection',
    title: 'Term Insurance',
    description: 'Pure life cover to protect dependents. Choose adequate sum assured and keep nominee details updated.',
    icon: ShieldCheck,
    color: 'bg-blue-500',
    features: [
      '10–15× annual income coverage',
      'Cover until planned retirement age',
      'Disclose health & lifestyle honestly'
    ]
  },
  {
    badge: 'Protection',
    title: 'Health Insurance',
    description: 'Safeguard savings from medical costs with a family floater and high-deductible top-up.',
    icon: HeartPulse,
    color: 'bg-red-500',
    features: [
      'Cashless network hospitals',
      'No-claim bonus & restoration',
      'Consider OPD & maternity as needed'
    ]
  },
  {
    badge: 'Retirement & Tax',
    title: 'NPS (National Pension System)',
    description: 'NPS adds an extra tax deduction under Sec 80CCD(1B) up to ₹50,000 and builds a disciplined retirement corpus.',
    icon: Landmark,
    color: 'bg-green-500',
    features: [
      'Choose active or auto choice',
      'Low-cost equity & debt exposure',
      'Lock-in till retirement encourages discipline'
    ]
  },
  {
    badge: 'Goal Planning',
    title: 'Children’s Education Planning',
    description: 'Map current costs to future value, then back-calc SIP needed. Use equity for long horizon; debt for near-term.',
    icon: GraduationCap,
    color: 'bg-purple-500',
    features: [
      'Inflation-adjusted goal values',
      'Dedicated goal-based funds',
      'Annual review & rebalancing'
    ]
  },
  {
    badge: 'Lifetime Goal',
    title: 'Retirement Planning',
    description: 'Combine NPS + MF SIPs for growth, then shift to income strategies near retirement.',
    icon: Umbrella,
    color: 'bg-orange-500',
    features: [
      'Target corpus with SWP plan later',
      'Glide path: equity → hybrid → debt',
      'Tax-aware withdrawal strategy'
    ]
  },
  {
    badge: 'Instant Liquidity',
    title: 'Loan Against Mutual Fund',
    description: 'Unlock liquidity instantly by pledging your mutual fund investments without selling them.',
    icon: Wallet,
    color: 'bg-indigo-500',
    features: [
      'Typically lower rates than unsecured loans',
      'Quick & Hassle-Free Processing',
      'Units stay invested while pledged'
    ]
  },
  {
    badge: 'Quick Access',
    title: 'Emergency Fund',
    description: 'Build a cushion for emergencies with liquid & arbitrage mutual funds, which generally allow quick redemption.',
    icon: PiggyBank,
    color: 'bg-teal-500',
    features: [
      'Redemption proceeds typically in 1–2 working days',
      'Returns are market-linked, not guaranteed',
      'Lower volatility, but not risk-free'
    ]
  },
  {
    badge: 'Diversified Growth',
    title: 'Diversified Asset Allocation',
    description: 'Spread investments across equity, debt and gold to balance risk across asset classes.',
    icon: PieChart,
    color: 'bg-cyan-500',
    features: [
      'Diversification across asset classes',
      'Can help reduce overall portfolio volatility',
      'Aims for steadier long-term growth (not guaranteed)'
    ]
  },
  {
    badge: 'Private Markets',
    title: 'Private Equity',
    description: 'For experienced investors looking beyond listed markets. These are not mutual fund products — they are high risk and illiquid, and we act as a referral partner. Connect with us for details.',
    icon: Building2,
    color: 'bg-rose-500',
    features: [
      'Access through our partner',
      'Long holding periods; exits are not guaranteed',
      'You may lose some or all of your capital'
    ],
    link: { text: 'Connect with us for details', url: '#contact' }
  },
  {
    badge: 'Family & Personal Records',
    title: 'MyFamilyRecords',
    description: 'A plan is only as strong as the paperwork behind it — MyFamilyRecords keeps every policy, investment, identity document, and nominee detail in one secure place, so your family can actually find and use them when it matters.',
    icon: Vault,
    color: 'bg-violet-500',
    features: [
      'Insurance, investments, assets & liabilities in one view',
      'Nominee coverage tracked per policy, gaps flagged automatically',
      'Encrypted storage for PAN, Aadhaar & other identity documents'
    ]
  }
]

export default function Solutions() {
  const { t } = useLanguage()
  return (
    <section id="solutions" className="py-8 bg-white relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-primary-50 rounded-full blur-[100px] -mr-20 -mt-20 -z-10" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-50 rounded-full blur-[100px] -ml-20 -mb-20 -z-10" />

      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-primary-500">
            {t('Solutions & Use-Cases')}
          </h2>
          <h3 className="text-4xl md:text-5xl font-bold text-gray-900">
            {t('Pick what you need now — ')}<span className="text-primary-500">{t('add more as life evolves.')}</span>
          </h3>
          <p className="text-lg text-gray-600">
            {t('From protecting your family today to leaving a legacy tomorrow, we map every investment to a specific, measurable life goal.')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {solutions.map((solution, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-white rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-300 group overflow-hidden border border-gray-100 flex flex-col"
            >
              <div className={`h-2 w-full ${solution.color}`} />
              <div className="p-8 flex flex-col flex-grow">
                <div className="flex items-center justify-between mb-6">
                  <div className={`w-14 h-14 rounded-2xl ${solution.color} bg-opacity-10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                    <solution.icon className={`h-8 w-8 ${solution.color.replace('bg-', 'text-')}`} />
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${solution.color} text-white`}>
                    {t(solution.badge)}
                  </span>
                </div>

                <h4 className="text-2xl font-bold mb-3 text-gray-900">{t(solution.title)}</h4>
                <p className="text-gray-600 leading-relaxed mb-6">
                  {t(solution.description)}
                </p>

                <div className="mt-auto space-y-3 pt-6 border-t border-gray-100">
                  {solution.features.map((feature, fIndex) => (
                    <div key={fIndex} className="flex items-start">
                      <CheckCircle2 className="w-5 h-5 text-green-500 mr-3 flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-gray-700">{t(feature)}</span>
                    </div>
                  ))}
                  {solution.link && (
                    <a
                      href={solution.link.url}
                      className="inline-flex items-center pt-2 text-sm font-semibold text-primary-600 hover:text-primary-700 transition-colors"
                    >
                      {t(solution.link.text)}
                      <ArrowRight className="w-4 h-4 ml-1.5" />
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}