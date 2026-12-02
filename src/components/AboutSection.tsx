import React from 'react';
import { HeartHandshake, Sparkles, Globe } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';

const TAG_COLORS: Record<'blue' | 'emerald' | 'indigo' | 'amber', string> = {
  blue: 'text-[#0077cc]',
  emerald: 'text-emerald-600',
  indigo: 'text-indigo-600',
  amber: 'text-amber-600',
};

export const AboutSection: React.FC = () => {
  const { content } = useSiteContent();
  const { aboutSection } = content;

  return (
    <section
      id="about"
      className="py-16 sm:py-20 bg-white text-[#222222] relative"
      aria-labelledby="about-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 text-[#0077cc] text-xs font-bold tracking-wide uppercase border border-blue-200">
            <HeartHandshake className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{aboutSection.badge}</span>
          </div>

          <h2
            id="about-heading"
            className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#222222] tracking-tight"
          >
            {aboutSection.heading}
          </h2>

          <p className="text-base text-[#666666] leading-relaxed">
            {aboutSection.description}
          </p>
        </div>

        {/* Mission & Vision Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-14">
          <div
            className="text-white rounded-[10px] p-8 sm:p-10 shadow-md space-y-4"
            style={{ background: 'var(--g-blue)' }}
          >
            <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-white border border-white/30">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-black">{aboutSection.missionTitle}</h3>
            <p className="text-blue-50 text-sm sm:text-base leading-relaxed">
              {aboutSection.missionText}
            </p>
          </div>

          <div className="bg-white border border-[#eef2f7] rounded-[10px] p-8 sm:p-10 shadow-[0_2px_10px_rgba(0,0,0,0.06)] space-y-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-[#0077cc]">
              <Globe className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-black text-[#222222]">{aboutSection.visionTitle}</h3>
            <p className="text-[#666666] text-sm sm:text-base leading-relaxed">
              {aboutSection.visionText}
            </p>
          </div>
        </div>

        {/* Core Values 4-Grid */}
        <div>
          <h3 className="text-2xl font-bold text-center text-slate-900 mb-8">
            {aboutSection.valuesHeading}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {aboutSection.values.map((val, idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-xs hover:border-sky-300 transition-colors space-y-2"
              >
                <span className={`text-xs font-bold uppercase tracking-wider ${TAG_COLORS[val.tagColor] || 'text-[#0077cc]'}`}>
                  {val.tag}
                </span>
                <h4 className="text-base font-bold text-slate-900">{val.title}</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {val.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
