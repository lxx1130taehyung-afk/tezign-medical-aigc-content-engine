import React from 'react';
import { ArrowRight } from 'lucide-react';

type LandingTarget = 'content' | 'audit' | 'library';

const videoUrl = '/videoplayback.mp4';

function LandingCard({
  title,
  onClick,
}: {
  title: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        'group relative w-full max-w-[360px] text-left',
        'h-[140px] md:h-[160px]',
        'rounded-3xl border border-white/12 bg-white/5 backdrop-blur-2xl',
        'px-7 py-6 shadow-[0_18px_70px_rgba(0,0,0,0.38)]',
        'transition-all duration-300',
        'transform-gpu',
        'hover:-translate-y-1 hover:scale-[1.03] hover:border-white/30 hover:bg-white/7 hover:shadow-[0_22px_80px_rgba(0,0,0,0.42)]',
        'active:scale-[1.01]',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-white/35 focus-visible:ring-offset-2 focus-visible:ring-offset-black/40',
      ].join(' ')}
    >
      {/* Glass edge sheen (Apple-like, subtle) */}
      <div className="pointer-events-none absolute inset-0 rounded-3xl">
        {/* Corner-only specular highlights (edges brighter than center, not all around) */}
        <div className="absolute inset-0 rounded-3xl opacity-70 bg-[radial-gradient(220px_circle_at_12%_10%,rgba(255,255,255,0.30),transparent_62%)]" />
        <div className="absolute inset-0 rounded-3xl opacity-55 bg-[radial-gradient(190px_circle_at_88%_18%,rgba(255,255,255,0.18),transparent_65%)]" />
        <div className="absolute inset-0 rounded-3xl opacity-35 bg-[radial-gradient(240px_circle_at_85%_92%,rgba(255,255,255,0.14),transparent_70%)]" />
        {/* very subtle inner edge definition */}
        <div className="absolute inset-0 rounded-3xl shadow-[inset_0_1px_0_rgba(255,255,255,0.10),inset_0_0_0_1px_rgba(255,255,255,0.03)]" />
      </div>

      {/* Hover amplification: slightly brighter glass */}
      <div className="pointer-events-none absolute inset-0 rounded-3xl opacity-0 transition-opacity duration-300 group-hover:opacity-100">
        <div className="absolute inset-0 rounded-3xl bg-[radial-gradient(240px_circle_at_12%_10%,rgba(255,255,255,0.22),transparent_65%)]" />
        <div className="absolute inset-0 rounded-3xl bg-[radial-gradient(210px_circle_at_88%_18%,rgba(255,255,255,0.14),transparent_68%)]" />
        <div className="absolute inset-0 rounded-3xl shadow-[inset_0_1px_0_rgba(255,255,255,0.14),inset_0_0_0_1px_rgba(255,255,255,0.08)]" />
      </div>

      <div className="relative">
        <div className="flex items-start justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="text-white text-[20px] leading-tight font-medium tracking-tight transition-transform duration-300 origin-left group-hover:scale-[1.03]">
              {title}
            </div>
          </div>
        </div>

        <div className="mt-5 inline-flex items-center gap-2 text-white/70 text-[12px] font-medium transition-transform duration-300 origin-left group-hover:scale-[1.03]">
          <span className="transition-colors duration-300 group-hover:text-white">Enter</span>
          <ArrowRight size={16} className="transition-all duration-300 group-hover:text-white group-hover:translate-x-0.5" />
        </div>
      </div>
    </button>
  );
}

export function LandingPage({
  onNavigate,
}: {
  onNavigate: (target: LandingTarget) => void;
}) {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-black text-white">
      {/* Background video (optional) */}
      {videoUrl ? (
        <video
          className="absolute inset-0 h-full w-full object-cover"
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          src={videoUrl}
        />
      ) : (
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(900px_circle_at_20%_20%,rgba(0,65,133,0.55),transparent_60%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(900px_circle_at_80%_60%,rgba(255,255,255,0.10),transparent_55%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(120deg,rgba(0,0,0,0.85),rgba(0,0,0,0.35),rgba(0,0,0,0.85))]" />
          <div className="absolute inset-0 animate-[landingFloat_12s_ease-in-out_infinite] opacity-70 bg-[radial-gradient(600px_circle_at_60%_30%,rgba(0,65,133,0.35),transparent_60%)]" />
        </div>
      )}

      {/* Overlay */}
      <div className="absolute inset-0 bg-black/35" />
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(0,0,0,0.55),rgba(0,0,0,0.70))]" />

      {/* Content */}
      <div className="relative mx-auto flex min-h-screen max-w-[1200px] flex-col items-center justify-center px-6 py-16">
        <div className="text-center -mt-6 md:-mt-10">
          <h1 className="text-white tracking-tight">
            <span className="block text-white/80 font-medium text-[26px] md:text-[28px]">
              Welcome to the
            </span>
            <span className="block mt-3 md:mt-4 text-white font-semibold leading-[1.06] text-[40px] md:text-[50px]">
              AI Content Engine of Novartis
            </span>
          </h1>
        </div>

        <div className="mt-12 md:mt-14 w-full grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6 justify-items-center">
          <LandingCard
            title="DAM"
            onClick={() => onNavigate('library')}
          />
          <LandingCard
            title="AI Content Creation"
            onClick={() => onNavigate('content')}
          />
          <LandingCard
            title="AI Compliance Review"
            onClick={() => onNavigate('audit')}
          />
        </div>
      </div>

      {/* Bottom slogan (like reference) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-8 md:bottom-10 flex justify-center px-6">
        <div
          className="select-none text-[12px] md:text-[13px] text-white/55 tracking-[0.28em]"
          style={{ fontWeight: 450 }}
        >
          Reimagining medicine, together
        </div>
      </div>
    </div>
  );
}

