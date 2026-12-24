import React, { useState } from 'react'
import { CheckCircle2, AlertTriangle } from 'lucide-react'
import { useLanguage } from '../i18n/useLanguage'

// SEBI SIF framework: ₹10 lakh aggregate minimum per PAN across all
// investment strategies of the same SIF (accredited investors exempt).
const SIF_MIN = 1000000

const STRATEGIES = [
  { key: 'equity', name: 'Equity-oriented strategy', color: '#6366f1', dot: 'bg-indigo-500', amount: 600000, rate: 13 },
  { key: 'hybrid', name: 'Hybrid strategy', color: '#06b6d4', dot: 'bg-cyan-500', amount: 300000, rate: 10 },
  { key: 'debt', name: 'Debt-oriented strategy', color: '#10b981', dot: 'bg-emerald-500', amount: 100000, rate: 7.5 }
]

const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN')

const Slider = ({ label, value, display, min, max, step, onChange, minLabel, maxLabel }) => (
  <div>
    <div className="flex items-center justify-between mb-2">
      <label className="text-sm font-semibold text-gray-700">{label}</label>
      <div className="bg-primary-50 border border-primary-100 rounded-lg px-3 py-1">
        <span className="text-primary-600 font-bold">{display}</span>
      </div>
    </div>
    <input
      type="range"
      min={min} max={max} step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-500"
    />
    {minLabel && (
      <div className="flex justify-between text-xs text-gray-400 mt-1">
        <span>{minLabel}</span>
        <span>{maxLabel}</span>
      </div>
    )}
  </div>
)

export default function SifCalculator() {
  const { t } = useLanguage()
  const [amounts, setAmounts] = useState(() => Object.fromEntries(STRATEGIES.map((s) => [s.key, s.amount])))
  const [rates, setRates] = useState(() => Object.fromEntries(STRATEGIES.map((s) => [s.key, s.rate])))
  const [years, setYears] = useState(5)
  const [expense, setExpense] = useState(1.5)

  const rows = STRATEGIES.map((s) => {
    const netRate = Math.max(rates[s.key] - expense, -99) / 100
    const value = amounts[s.key] * Math.pow(1 + netRate, years)
    return { ...s, invested: amounts[s.key], value }
  })
  const totalInvested = rows.reduce((a, r) => a + r.invested, 0)
  const totalValue = rows.reduce((a, r) => a + r.value, 0)
  const gain = totalValue - totalInvested
  const meetsMin = totalInvested >= SIF_MIN
  const cagr = totalInvested > 0 ? (Math.pow(totalValue / totalInvested, 1 / years) - 1) * 100 : 0

  // Donut: share of projected value by strategy
  const circumference = 2 * Math.PI * 70
  let offset = 0
  const arcs = rows.filter((r) => r.value > 0).map((r) => {
    const dash = totalValue > 0 ? (r.value / totalValue) * circumference : 0
    const arc = { key: r.key, color: r.color, dash, offset }
    offset += dash
    return arc
  })

  return (
    <div className="bg-white rounded-3xl shadow-xl p-8 lg:p-12 border border-gray-100 max-w-4xl mx-auto">
      <div className="mb-8">
        <h3 className="text-3xl font-bold text-gray-900 mb-2">{t('SIF Calculator')}</h3>
        <p className="text-gray-600">
          {t('Split an investment across SIF strategies, check the ₹10 lakh minimum per PAN, and estimate the value after costs.')}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="space-y-6">
          {STRATEGIES.map((s) => (
            <div key={s.key} className="rounded-2xl border border-gray-100 p-4 space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-gray-900">
                <span className={`w-3 h-3 rounded-full ${s.dot}`} />
                {t(s.name)}
              </div>
              <Slider
                label={t('Amount')}
                value={amounts[s.key]}
                display={inr(amounts[s.key])}
                min={0} max={10000000} step={50000}
                onChange={(v) => setAmounts((a) => ({ ...a, [s.key]: v }))}
              />
              <Slider
                label={t('Expected Return Rate (p.a)')}
                value={rates[s.key]}
                display={`${rates[s.key]}%`}
                min={1} max={25} step={0.5}
                onChange={(v) => setRates((r) => ({ ...r, [s.key]: v }))}
              />
            </div>
          ))}

          <Slider
            label={t('Time Period')}
            value={years}
            display={`${years} ${years > 1 ? t('Yrs') : t('Yr')}`}
            min={1} max={20} step={1}
            onChange={setYears}
            minLabel={`1 ${t('Yr')}`} maxLabel={`20 ${t('Yrs')}`}
          />
          <Slider
            label={t('Annual expense ratio (TER)')}
            value={expense}
            display={`${expense}%`}
            min={0} max={3} step={0.05}
            onChange={setExpense}
            minLabel="0%" maxLabel="3%"
          />
        </div>

        <div className="space-y-6">
          {/* Minimum threshold check */}
          <div className={`flex gap-3 items-start rounded-2xl p-5 border text-sm ${meetsMin ? 'bg-green-50 border-green-200 text-green-900' : 'bg-yellow-50 border-yellow-300 text-yellow-900'}`}>
            {meetsMin
              ? <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              : <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />}
            <div>
              <p className="font-bold">
                {meetsMin ? t('Meets the ₹10 lakh SIF minimum') : `${t('Short of the ₹10 lakh SIF minimum by')} ${inr(SIF_MIN - totalInvested)}`}
              </p>
              <p className="mt-1">
                {t('The minimum is the aggregate across all strategies of the same SIF, per PAN — not per strategy. Accredited investors are exempt.')}
              </p>
            </div>
          </div>

          {/* Donut */}
          <div className="flex flex-col items-center">
            <div className="relative w-52 h-52 mb-6">
              <svg viewBox="0 0 160 160" className="w-full h-full transform -rotate-90">
                <circle cx="80" cy="80" r="70" fill="none" stroke="#f3f4f6" strokeWidth="18" />
                {arcs.map((a) => (
                  <circle
                    key={a.key}
                    cx="80" cy="80" r="70"
                    fill="none"
                    stroke={a.color}
                    strokeWidth="18"
                    strokeDasharray={`${a.dash} ${circumference - a.dash}`}
                    strokeDashoffset={`${-a.offset}`}
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xs text-gray-500 font-medium">{t('Total value')}</span>
                <span className="text-lg font-black text-gray-900">{inr(totalValue)}</span>
              </div>
            </div>
          </div>

          {/* Per-strategy breakdown */}
          <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100 space-y-3">
            {rows.map((r) => (
              <div key={r.key} className="flex justify-between items-center gap-4">
                <span className="flex items-center gap-2 text-sm text-gray-600">
                  <span className={`w-2.5 h-2.5 rounded-full ${r.dot}`} />
                  {t(r.name)}
                </span>
                <span className="text-sm font-bold text-gray-900 text-right">{inr(r.value)}</span>
              </div>
            ))}
            <div className="border-t border-gray-200 pt-3 flex justify-between items-center">
              <span className="text-sm text-gray-500">{t('Invested amount')}</span>
              <span className="font-bold text-gray-900">{inr(totalInvested)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">{t('Est. returns')}</span>
              <span className={`font-bold ${gain >= 0 ? 'text-green-600' : 'text-red-600'}`}>{inr(gain)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">{t('Blended return after costs (p.a)')}</span>
              <span className="font-bold text-gray-900">{cagr.toFixed(2)}%</span>
            </div>
            <div className="border-t border-gray-200 pt-3 flex justify-between items-center">
              <span className="text-sm font-semibold text-gray-700">{t('Total value')}</span>
              <span className="text-xl font-black text-primary-600">{inr(totalValue)}</span>
            </div>
          </div>
        </div>
      </div>

      <p className="text-xs text-gray-500 leading-relaxed mt-8">
        {t('Illustrative only. Assumes a constant annual return less the expense ratio, compounded yearly, with no exit loads, taxes or interim redemptions. SIF returns are market-linked and not guaranteed; strategies using derivatives or short exposure can lose money. Read the ISID before investing.')}
      </p>
    </div>
  )
}
