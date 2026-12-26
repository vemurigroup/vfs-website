import React from 'react'
import { motion } from 'framer-motion'
import {
  Layers,
  Building2,
  ShieldAlert,
  TrendingUp,
  Landmark,
  PieChart,
  FileText,
  Droplets,
  Scale,
  CheckCircle,
  ExternalLink,
  ChevronRight,
  Mail,
  MessageCircle,
  ArrowLeft,
  Info
} from 'lucide-react'
import { useLanguage } from '../i18n/useLanguage'
import SifCalculator from './SifCalculator'
import SifVideos from './SifVideos'
import ArnDisclosure from './ArnDisclosure'

const about = [
  { badge: 'Professionally managed', title: 'Defined strategies', description: 'Each investment strategy has a stated objective, portfolio framework and offer document.', icon: Layers, color: 'bg-primary-500' },
  { badge: 'Pooled structure', title: 'AMC-managed portfolio', description: 'Investments are pooled and managed by the asset management company under the applicable regulations.', icon: Building2, color: 'bg-blue-500' },
  { badge: 'Know the risk', title: 'More complexity', description: 'Some strategies may use derivatives, short exposure or dynamic allocation. Understand the strategy before investing.', icon: ShieldAlert, color: 'bg-orange-500' }
]

const strategies = [
  { title: 'Equity-oriented strategies', description: 'May include equity long-short, equity ex-top 100 and sector-rotation approaches, subject to the permitted strategy framework.', icon: TrendingUp, color: 'bg-green-500' },
  { title: 'Debt-oriented strategies', description: 'May use differentiated debt-market strategies. Credit risk, duration risk and liquidity should be reviewed carefully.', icon: Landmark, color: 'bg-indigo-500' },
  { title: 'Hybrid strategies', description: 'May combine equity and debt exposures and use permitted derivatives or hedging approaches.', icon: PieChart, color: 'bg-cyan-500' }
]

const amcs = [
  ['360 ONE', 'DynaSIF', 'https://www.360.one/dyna-sif', '360.one/dyna-sif'],
  ['Aditya Birla Sun Life', 'Apex SIF', 'https://apexsif.adityabirlacapital.com/', 'Apex SIF website'],
  ['AlphaGrep', 'Eminence SIF', 'https://www.eminencesif.ai/', 'Eminence SIF website'],
  ['Bandhan', 'Arudha SIF', 'https://arudhasif.com/', 'Arudha SIF website'],
  ['Edelweiss', 'Altiva SIF', 'https://www.edelweissmf.com/altivasif', 'Altiva SIF information'],
  ['Franklin Templeton', 'Sapphire SIF', 'https://www.franklintempletonindia.com/', 'Franklin Templeton India'],
  ['HDFC', 'H-SIF', 'https://www.hdfcfund.com/', 'HDFC Mutual Fund'],
  ['HSBC', 'RedHex SIF', 'https://www.assetmanagement.hsbc.co.in/', 'HSBC Asset Management India'],
  ['ICICI Prudential', 'iSIF', 'https://www.isif.icicipruamc.com/', 'iSIF website'],
  ['Invesco', 'Summit SIF', 'https://summitsif.invescomutualfund.com/', 'Summit SIF website'],
  ['ITI', 'Diviniti SIF', 'https://sif.itiamc.com/', 'Diviniti SIF website'],
  ['Jio BlackRock', 'Prism SIF', 'https://www.jioblackrockamc.com/prismsif', 'Prism SIF website'],
  ['Kotak Mahindra', 'Infinity SIF', 'https://www.kotakmf.com/', 'Kotak Mutual Fund'],
  ['Mahindra Manulife', 'MSIF', 'https://www.mahindramanulife.com/msif', 'MSIF website'],
  ['Mirae Asset', 'Platinum SIF', 'https://platinumsif.miraeassetmf.co.in/', 'Platinum SIF website'],
  ['quant', 'qSIF', 'https://www.qsif.com/', 'qSIF website'],
  ['SBI', 'Magnum SIF', 'https://www.sbimf.com/', 'SBI Mutual Fund'],
  ['Sundaram', 'Select SIF', 'https://www.sundarammutual.com/', 'Sundaram Mutual Fund'],
  ['Tata', 'Titanium SIF', 'https://www.tatamutualfund.com/sif', 'Titanium SIF website'],
  ['The Wealth Company', 'WSIF', 'https://www.wealthcompanyamc.in/wsif/', 'WSIF website'],
  ['Union', 'Arthaya SIF', 'https://www.unionmf.com/', 'Union Mutual Fund']
]

const eligibility = [
  { title: 'Read the ISID', description: 'Review the Investment Strategy Information Document, risk band, asset allocation and permitted derivative exposure.', icon: FileText },
  { title: 'Check liquidity', description: 'Review subscription and redemption frequency, notice periods, exit loads and any liquidity-management provisions.', icon: Droplets },
  { title: 'Understand threshold rules', description: 'Understand how investor-initiated transactions and market movements can affect the minimum investment threshold.', icon: Scale }
]

const risks = [
  { title: 'Market and volatility risk', description: 'Portfolio values can decline, and losses may be significant.' },
  { title: 'Derivatives and short exposure', description: 'Derivatives can increase complexity and may magnify losses as well as gains.' },
  { title: 'Liquidity risk', description: 'Redemptions may be available only on specified dealing days or subject to notice periods and other conditions.' },
  { title: 'Strategy and manager risk', description: "Performance depends on investment decisions, risk controls and the strategy's ability to work across market conditions." }
]

const tools = [
  { badge: 'Performance dashboard', title: 'SIF India', description: 'Browse SIF performance by strategy and period, review NAV-based returns and explore fund-level research.', url: 'https://www.sifindia.com/performance', link: 'Open SIF India Performance' },
  { badge: 'Side-by-side comparison', title: 'MeraSIF', description: 'Compare selected SIFs across NAV returns, risk indicators, AUM and other available metrics.', url: 'https://www.merasif.com/compare.html', link: 'Open MeraSIF Compare' },
  { badge: 'Performance analytics', title: 'SIF360', description: 'Explore SIF performance analytics, fund screening and category-based comparison tools.', url: 'https://www.sif360.com/', link: 'Open SIF360' },
  { badge: 'Official industry source', title: 'AMFI SIF Factsheets', description: 'Access monthly SIF factsheets and verify scheme details and reported performance against AMC disclosures.', url: 'https://www.amfiindia.com/sif/sif-online-center/download-factsheets', link: 'Open AMFI SIF Factsheets' },
  { badge: 'Official investor centre', title: 'AMFI SIF Online Centre', description: 'Find portfolio disclosures, annual reports, factsheets and other SIF investor information.', url: 'https://www.amfiindia.com/sif/investor-corner', link: 'Open AMFI SIF Online Centre' },
  { badge: 'Research & comparison', title: 'SIFcase', description: 'Explore its SIF comparison and research features, including available return and risk information.', url: 'https://www.sifcase.com/', link: 'Open SIFcase' }
]

const jumpLinks = [
  { name: 'About SIF', id: 'sif-about' },
  { name: 'Videos', id: 'sif-videos' },
  { name: 'Strategies', id: 'sif-strategies' },
  { name: 'AMC Directory', id: 'sif-amcs' },
  { name: 'Eligibility', id: 'sif-eligibility' },
  { name: 'Risks', id: 'sif-risks' },
  { name: 'Calculator', id: 'sif-calculator' },
  { name: 'Performance Tools', id: 'sif-performance' },
  { name: 'Contact', id: 'sif-contact' }
]

const SectionHead = ({ eyebrow, title, lede }) => {
  const { t } = useLanguage()
  return (
    <div className="text-center max-w-3xl mx-auto mb-12 space-y-4">
      <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-primary-500">{t(eyebrow)}</h2>
      <h3 className="text-3xl md:text-4xl font-bold text-gray-900">{t(title)}</h3>
      {lede && <p className="text-lg text-gray-600">{t(lede)}</p>}
    </div>
  )
}

export default function SifPage({ onNavigateHome }) {
  const { t } = useLanguage()

  React.useEffect(() => {
    const prev = document.title
    document.title = 'Specialized Investment Funds (SIF) India | Vemuri Financial Services'
    return () => { document.title = prev }
  }, [])

  const jumpTo = (e, id) => {
    e.preventDefault()
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="pt-28 md:pt-32 pb-16 min-h-screen bg-gray-50">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 to-slate-800 text-white py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-yellow-500/30 text-yellow-500 text-sm font-bold tracking-widest uppercase mb-8"
          >
            {t('Specialized Investment Funds · India')}
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-6xl font-black mb-6 leading-tight"
          >
            {t('Explore a more ')}<span className="text-yellow-500">{t('specialised approach to investing.')}</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg md:text-xl text-slate-300 max-w-3xl mx-auto mb-10 leading-relaxed"
          >
            {t('Understand SEBI-regulated Specialized Investment Funds (SIFs), explore strategy types and access official SIF information from asset management companies in one place.')}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <a
              href="#sif-amcs"
              onClick={(e) => jumpTo(e, 'sif-amcs')}
              className="px-8 py-4 bg-yellow-500 text-slate-900 font-bold rounded-xl hover:bg-yellow-400 transition-colors w-full sm:w-auto"
            >
              {t('Explore SIF AMC websites')}
            </a>
            <a
              href="#sif-contact"
              onClick={(e) => jumpTo(e, 'sif-contact')}
              className="px-8 py-4 bg-white/10 text-white border border-white/20 font-bold rounded-xl hover:bg-white/20 transition-colors w-full sm:w-auto inline-flex justify-center items-center gap-2"
            >
              {t('Request a discussion')} <ChevronRight className="w-5 h-5" />
            </a>
          </motion.div>
        </div>
      </section>

      {/* Jump links */}
      <div className="bg-yellow-500 text-slate-900 py-3 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-bold">
          <button onClick={onNavigateHome} className="inline-flex items-center gap-1 hover:underline">
            <ArrowLeft className="w-4 h-4" /> {t('Home')}
          </button>
          {jumpLinks.map((l) => (
            <a key={l.id} href={`#${l.id}`} onClick={(e) => jumpTo(e, l.id)} className="hover:underline">{t(l.name)}</a>
          ))}
        </div>
      </div>

      {/* About */}
      <section id="sif-about" className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-32">
        <SectionHead
          eyebrow="About SIF"
          title="What is a Specialized Investment Fund?"
          lede="A Specialized Investment Fund (SIF) is a distinct investment product within SEBI's mutual fund regulatory framework. It is designed to offer specified, differentiated investment strategies between conventional mutual funds and portfolio management services."
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {about.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 group overflow-hidden border border-gray-100 flex flex-col"
            >
              <div className={`h-1.5 w-full ${item.color}`} />
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl ${item.color} bg-opacity-10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                    <item.icon className={`h-6 w-6 ${item.color.replace('bg-', 'text-')}`} />
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${item.color} text-white`}>{t(item.badge)}</span>
                </div>
                <h4 className="text-xl font-bold mb-2 text-gray-900">{t(item.title)}</h4>
                <p className="text-sm text-gray-600 leading-relaxed">{t(item.description)}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Videos */}
      <section id="sif-videos" className="pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-32">
        <SectionHead
          eyebrow="Videos"
          title="Watch and learn about SIFs"
          lede="Short and in-depth explainers on what SIFs are, how their strategies work and the risks involved."
        />
        <SifVideos />
      </section>

      {/* Strategies */}
      <section id="sif-strategies" className="py-16 bg-white border-y border-gray-100 scroll-mt-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHead
            eyebrow="Strategies"
            title="Common SIF strategy categories"
            lede="The strategy name, permitted exposures, risk band and liquidity terms must be checked in the latest Investment Strategy Information Document (ISID)."
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {strategies.map((s, i) => (
              <div key={i} className="bg-white rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-300 group overflow-hidden border border-gray-100">
                <div className={`h-2 w-full ${s.color}`} />
                <div className="p-8">
                  <div className={`w-14 h-14 rounded-2xl ${s.color} bg-opacity-10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                    <s.icon className={`h-8 w-8 ${s.color.replace('bg-', 'text-')}`} />
                  </div>
                  <h4 className="text-2xl font-bold mb-3 text-gray-900">{t(s.title)}</h4>
                  <p className="text-gray-600 leading-relaxed">{t(s.description)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AMC directory */}
      <section id="sif-amcs" className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-32">
        <SectionHead
          eyebrow="AMC Directory"
          title="SIF AMC website directory"
          lede="Use these links to visit the respective AMC/SIF information pages. Product availability, names and website paths may change; always verify current scheme documents and disclosures on the official AMC website."
        />
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left">
            <thead>
              <tr className="bg-primary-50 text-primary-700 text-xs font-bold uppercase tracking-wider">
                <th className="px-6 py-4">{t('AMC / Fund house')}</th>
                <th className="px-6 py-4">{t('SIF brand')}</th>
                <th className="px-6 py-4">{t('Official SIF / AMC information')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {amcs.map(([amc, brand, url, label]) => (
                <tr key={amc} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-3.5 font-semibold text-gray-900">{amc}</td>
                  <td className="px-6 py-3.5 text-gray-700">{brand}</td>
                  <td className="px-6 py-3.5">
                    <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-primary-600 hover:text-primary-700 font-medium">
                      {label} <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-gray-500 mt-4">
          {t("Directory compiled from publicly available AMC information and industry listings. A link to an AMC's main website is provided where a dedicated SIF URL could not be reliably confirmed. Please check the AMC's current SIF page and offer documents.")}
        </p>
      </section>

      {/* Eligibility */}
      <section id="sif-eligibility" className="py-16 bg-white border-y border-gray-100 scroll-mt-32">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHead
            eyebrow="Eligibility"
            title="Eligibility and minimum investment"
            lede="SEBI's framework prescribes an aggregate minimum investment threshold of ₹10 lakh per PAN across SIF investment strategies within the same SIF, subject to applicable exemptions, including for eligible accredited investors."
          />
          <div className="flex gap-3 items-start bg-yellow-50 border-l-4 border-yellow-500 rounded-xl p-5 mb-10 text-sm text-yellow-900">
            <Info className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <p><strong>{t('Important:')}</strong> {t("The ₹10 lakh threshold is not a separate minimum for every strategy. Confirm the current rules, investor eligibility and the specific AMC's application requirements before accepting an application.")}</p>
          </div>
          <div className="space-y-8">
            {eligibility.map((e, i) => (
              <div key={i} className="flex gap-6 items-start">
                <div className="flex-shrink-0 w-16 h-16 bg-teal-50 rounded-2xl flex items-center justify-center">
                  <e.icon className="w-8 h-8 text-teal-600" />
                </div>
                <div>
                  <h4 className="text-xl font-bold text-gray-900 mb-2">{t(e.title)}</h4>
                  <p className="text-gray-600 leading-relaxed">{t(e.description)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Risks */}
      <section id="sif-risks" className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-32">
        <SectionHead
          eyebrow="Risks"
          title="Risks to understand before investing"
          lede="SIFs are not capital-protected products. Outcomes depend on the strategy, market conditions, portfolio construction and execution."
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {risks.map((r, i) => (
            <div key={i} className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
              <div className="h-1.5 w-full bg-red-500" />
              <div className="p-6">
                <ShieldAlert className="w-7 h-7 text-red-500 mb-4" />
                <h4 className="text-lg font-bold mb-2 text-gray-900">{t(r.title)}</h4>
                <p className="text-sm text-gray-600 leading-relaxed">{t(r.description)}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Calculator */}
      <section id="sif-calculator" className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-32">
        <SectionHead
          eyebrow="Calculator"
          title="SIF allocation & value calculator"
          lede="Spread an amount across equity, hybrid and debt SIF strategies, check it against the ₹10 lakh per-PAN minimum, and see an illustrative value after expenses."
        />
        <SifCalculator />
      </section>

      {/* Performance tools */}
      <section id="sif-performance" className="py-16 bg-white border-y border-gray-100 scroll-mt-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHead
            eyebrow="Performance Tools"
            title="Live SIF performance & comparison tools"
            lede="Explore latest available NAVs, historical returns and side-by-side comparisons through independent research platforms and official industry disclosures. Data refresh frequency and coverage differ by platform."
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tools.map((tool, i) => (
              <div key={i} className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 flex flex-col p-6">
                <span className="self-start px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-primary-50 text-primary-700 mb-4">{t(tool.badge)}</span>
                <h4 className="text-xl font-bold mb-2 text-gray-900">{tool.title}</h4>
                <p className="text-sm text-gray-600 leading-relaxed mb-6 flex-grow">{t(tool.description)}</p>
                <div className="pt-4 border-t border-gray-100">
                  <a
                    href={tool.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center px-3 py-1.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg text-xs font-semibold text-gray-700 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5 mr-1.5 text-primary-500" />
                    {t(tool.link)}
                  </a>
                </div>
              </div>
            ))}
          </div>
          <div className="flex gap-3 items-start bg-yellow-50 border-l-4 border-yellow-500 rounded-xl p-5 mt-10 text-sm text-yellow-900">
            <Info className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <p><strong>{t('Important:')}</strong> {t("These are external third-party comparison/research resources, except AMFI which is the industry association's official information source. Vemuri Financial Services does not control their data, methodology or update frequency. Performance figures can differ due to plan type (Regular/Direct), option (Growth/IDCW), date range, NAV cut-off and calculation method. Always cross-check the latest NAV, factsheet, portfolio disclosure and Investment Strategy Information Document (ISID) with AMFI/the respective AMC before relying on a figure. Past performance is not indicative of future returns.")}</p>
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section id="sif-contact" className="py-16 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-32">
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-3xl p-8 md:p-12 text-center">
          <h3 className="text-3xl md:text-4xl font-black mb-4">{t('Explore whether a SIF fits your ')}<span className="text-yellow-500">{t('financial goals')}</span></h3>
          <p className="text-slate-300 max-w-2xl mx-auto mb-8 leading-relaxed">
            {t('Connect with Vemuri Financial Services for information about SIF strategies, product documents and distribution-related assistance. Suitability should be assessed against your financial situation, risk tolerance and investment horizon.')}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href="mailto:vemurifin@gmail.com?subject=SIF%20Enquiry"
              className="px-8 py-4 bg-yellow-500 text-slate-900 font-bold rounded-xl hover:bg-yellow-400 transition-colors w-full sm:w-auto inline-flex justify-center items-center gap-2"
            >
              <Mail className="w-5 h-5" /> {t('Send SIF enquiry')}
            </a>
            <a
              href="https://wa.me/919886291668?text=Hi%2C%20I%27d%20like%20to%20know%20more%20about%20SIF"
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-4 bg-white/10 text-white border border-white/20 font-bold rounded-xl hover:bg-white/20 transition-colors w-full sm:w-auto inline-flex justify-center items-center gap-2"
            >
              <MessageCircle className="w-5 h-5" /> {t('Chat on WhatsApp')}
            </a>
          </div>
          <p className="text-sm text-slate-400 mt-6">{t('Email')}: <a href="mailto:vemurifin@gmail.com?subject=SIF%20Enquiry" className="text-yellow-500 hover:underline">vemurifin@gmail.com</a></p>
          <ArnDisclosure inline className="text-xs text-slate-400 mt-3" />
        </div>
      </section>

      {/* Disclaimer */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl border border-gray-200 p-6 md:p-8 text-sm text-gray-600 leading-relaxed space-y-4">
          <div className="bg-primary-50 border border-primary-100 rounded-xl p-4 text-gray-700">
            <p className="font-bold text-gray-900">{t('Distributor disclosure')}</p>
            <ArnDisclosure className="mt-2" />
            <p className="mt-3">
              {t('SIF distribution is subject to the applicable NISM certification, ARN endorsement and AMC empanelment. We facilitate distribution only and do not provide investment advice or portfolio management services unless separately registered to do so. In accordance with AMFI guidelines, we disclose that we earn incidental/trail commission from Asset Management Companies for distributing their products.')}
            </p>
          </div>
          <p className="flex gap-3 items-start">
            <CheckCircle className="w-5 h-5 text-primary-500 flex-shrink-0 mt-0.5" />
            <span><strong className="text-gray-900">{t('SEBI-mandated risk warning:')}</strong> “{t('Investments in Specialized Investment Fund involves relatively higher risk including potential loss of capital, liquidity risk and market volatility. Please read all investment strategy related documents carefully before making the investment decision.')}”</span>
          </p>
          <p>{t("This webpage is for general information and investor education only. It is not a promise or guarantee of returns, a research recommendation, or a substitute for the latest scheme/strategy documents. Past performance, where available, does not assure future results. Tax treatment depends on applicable law and the investor's circumstances; consult a qualified tax adviser. Product names, availability, eligibility, minimum investment rules and links may change. Please verify details with the relevant AMC and official regulatory disclosures. Distribution services are subject to applicable certification, registration, ARN endorsement and AMC empanelment requirements.")}</p>
          <p className="text-xs text-gray-500">
            {t('Regulatory references')}:{' '}
            <a href="https://www.sebi.gov.in/legal/circulars/feb-2025/regulatory-framework-for-specialized-investment-funds-sif-_92299.html" target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">{t('SEBI SIF framework')}</a>
            {' · '}
            <a href="https://www.amfiindia.com/sif/sif-online-center/download-factsheets" target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">{t('AMFI SIF factsheets')}</a>
            {' · '}
            <a href="https://www.sebi.gov.in/sebiweb/other/OtherAction.do?doMutualFund=yes&mftype=2%2F1000" target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">{t('SEBI SIF disclosures')}</a>
          </p>
        </div>
      </section>
    </div>
  )
}
