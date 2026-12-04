import { Mail, GitBranch } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { PulseButton } from './PulseButton';

export function Footer() {
  return (
    <footer
      id="contact"
      className="border-t border-[#7B3F00]/50 bg-[#3D1C02] px-5 py-16 text-[#FAF8F5] md:px-12 md:py-24"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="flex flex-col justify-between gap-10 border-b border-[#7B3F00]/50 pb-14 lg:flex-row lg:items-end">
          <div>
            <p className="mb-3 inline-block rounded-full bg-[#0047AB] px-3.5 py-1 text-xs font-bold uppercase tracking-[0.22em] text-[#FAF8F5]">
              Start a Conversation
            </p>
            <h2 className="text-[clamp(2.75rem,9vw,112px)] font-black uppercase leading-[0.86] tracking-tight text-[#FAF8F5]">
              Let&apos;s Build
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <PulseButton href={`mailto:${PROFILE.email}`} showArrow={false}>
              <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{PROFILE.email}</span>
            </PulseButton>
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#7B3F00] bg-[#2A1201] px-6 py-3.5 text-sm font-semibold uppercase tracking-[0.12em] text-[#FAF8F5] transition-colors duration-300 hover:border-[#0047AB] hover:bg-[#0047AB]"
            >
              <GitBranch className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>GitHub</span>
            </a>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-3 text-xs uppercase tracking-[0.16em] text-[#FAF8F5]/75 sm:flex-row sm:items-center">
          <span>
            {PROFILE.name} ({PROFILE.handle})
          </span>
          <span>{PROFILE.location}</span>
        </div>
      </div>
    </footer>
  );
}
