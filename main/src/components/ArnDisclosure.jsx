import React from 'react'
import { useLanguage } from '../i18n/useLanguage'
import { ARN, ARN_HOLDER, BRAND, TAGLINE } from './arnConfig'

// Name + tagline + ARN block (rules and wording live in arnConfig.js).

export default function ArnDisclosure({ inline = false, className = '' }) {
  const { t } = useLanguage()

  if (inline) {
    return (
      <p className={className}>
        {ARN_HOLDER} · {TAGLINE} · <span className="whitespace-nowrap">{ARN}</span> · {t('Brand name')}: {BRAND}
      </p>
    )
  }

  return (
    <div className={className}>
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
        <dt className="text-gray-500">{t('ARN holder')}:</dt>
        <dd className="font-bold text-gray-900">{ARN_HOLDER}</dd>
        <dt className="text-gray-500">{t('Registration')}:</dt>
        <dd className="font-bold text-gray-900">{TAGLINE} · <span className="whitespace-nowrap">{ARN}</span></dd>
        <dt className="text-gray-500">{t('Brand name')}:</dt>
        <dd className="font-bold text-gray-900">{BRAND}</dd>
      </dl>
      <p className="mt-3">
        {t('Vemuri Financial Services is the brand name under which Sita Rama Ranganadha Ramanujadasu Vemuri, the ARN holder, acts as a Mutual Fund Distributor (MFD) and deals in the distribution of mutual funds.')}
      </p>
    </div>
  )
}
