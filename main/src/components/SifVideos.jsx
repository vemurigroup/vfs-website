import React, { useState } from 'react'
import { Play, Clock, Info } from 'lucide-react'
import { useLanguage } from '../i18n/useLanguage'

// Third-party explainer videos for the SIF page. Chosen for neutral,
// educational content (no product pitches, return claims or "should you
// invest" / "smarter than" framing, no AMC names or logos in the video or its
// thumbnail — AMFI Code of Conduct 4(b), 4(k)). Headings are
// our own neutral wording, not the YouTube titles. Each was checked on
// YouTube (exists, embeddable) in Dec 2026 — re-check before adding more.
// The YouTube player only loads when the visitor presses play
// (youtube-nocookie.com), so the page stays fast and no YouTube cookies are
// set until then.
const SIF_VIDEOS = [
  { id: 'AaxKQhwaLDc', title: 'SIFs in one minute', level: 'Quick intro', minutes: 1, source: 'bekifaayati' },
  { id: 'zJ3n_17NDPg', title: 'How SIFs work and their seven investment strategies', level: 'Strategy types', minutes: 6, source: 'ICICI Direct' },
  { id: 'VV4Ke71NZ6Y', title: 'SIFs in depth: how they compare with mutual funds, PMS and AIFs', level: 'In-depth webinar', minutes: 68, source: 'International College of Financial Planning' },
]

function VideoCard({ video }) {
  const { t } = useLanguage()
  const [playing, setPlaying] = useState(false)

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden flex flex-col">
      <div className="relative aspect-video bg-slate-900">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`}
            title={t(video.title)}
            className="absolute inset-0 w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="absolute inset-0 w-full h-full group"
            aria-label={`${t('Play video')}: ${t(video.title)}`}
          >
            <img
              src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`}
              alt=""
              loading="lazy"
              width="480"
              height="360"
              className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
            />
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="w-16 h-16 rounded-full bg-red-600 group-hover:bg-red-700 group-hover:scale-110 transition-all flex items-center justify-center shadow-xl">
                <Play className="w-7 h-7 text-white fill-white ml-1" />
              </span>
            </span>
          </button>
        )}
      </div>
      <div className="p-5 flex flex-col flex-grow">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-primary-50 text-primary-700">{t(video.level)}</span>
          <span className="text-xs text-gray-500 inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {video.minutes} {t('min')}</span>
        </div>
        <h4 className="text-lg font-bold text-gray-900 leading-snug mb-2">{t(video.title)}</h4>
        <p className="text-xs text-gray-500 mt-auto" data-third-party>{t('Source')}: {video.source} · YouTube</p>
      </div>
    </div>
  )
}

export default function SifVideos() {
  const { t } = useLanguage()
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {SIF_VIDEOS.map((v) => <VideoCard key={v.id} video={v} />)}
      </div>
      <div className="flex gap-3 items-start bg-yellow-50 border-l-4 border-yellow-500 rounded-xl p-4 mt-8 text-xs text-yellow-900">
        <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
        <p>{t("These videos are made by third parties and are shown for general education only. Views expressed are the presenters' own and are not a recommendation by Vemuri Financial Services. Mutual Fund investments are subject to market risks, read all scheme related documents carefully.")}</p>
      </div>
    </>
  )
}
