import React, { useState } from 'react';
import { LaunchItem } from '../types';
import { getRocketVisualDossier } from '../data/rocketVisuals';
import { Image as ImageIcon, ExternalLink, Camera, Sparkles, CheckCircle, ShieldCheck } from 'lucide-react';

interface RocketImageViewerProps {
  launch: LaunchItem;
}

export const RocketImageViewer: React.FC<RocketImageViewerProps> = ({ launch }) => {
  const dossier = getRocketVisualDossier(launch.rocket.name, launch.agency.name);

  // Use API image if provided, else curated high-res dossier image
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  const [hasError, setHasError] = useState<boolean>(false);

  // Curate available photos for this launch
  const images: Array<{ url: string; caption: string; credit: string; tag: string }> = [];

  if (launch.imageUrl) {
    images.push({
      url: launch.imageUrl,
      caption: `${launch.rocket.name} scheduled for ${launch.name}`,
      credit: `${launch.agency.name} / Launch Library`,
      tag: 'OFFICIAL MISSION ARCHIVE',
    });
  }

  images.push({
    url: dossier.primaryImageUrl,
    caption: dossier.imageCaption,
    credit: dossier.imageCredit,
    tag: 'FLIGHT VEHICLE PROFILE',
  });

  if (dossier.secondaryImageUrl) {
    images.push({
      url: dossier.secondaryImageUrl,
      caption: `${launch.rocket.name} propulsion and structural flight configuration`,
      credit: 'Spaceflight Photography Archive',
      tag: 'LIFTOFF / ASCENT CONFIGURATION',
    });
  }

  const currentImage = images[activeImageIndex] || images[0];

  return (
    <div className="space-y-4">
      {/* Main High-Res Image Canvas */}
      <div className="relative rounded-2xl overflow-hidden border border-cyan-500/30 bg-[#03060f] shadow-2xl group">
        <div className="relative w-full h-80 sm:h-96 md:h-[440px] bg-slate-950 flex items-center justify-center overflow-hidden">
          <img
            src={hasError ? dossier.primaryImageUrl : currentImage.url}
            alt={`${launch.rocket.name} mission`}
            referrerPolicy="no-referrer"
            onError={() => setHasError(true)}
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
          />

          {/* Vignette Overlay Gradients */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#02050c] via-transparent to-black/40 pointer-events-none" />

          {/* Top Tag & Telemetry HUD */}
          <div className="absolute top-4 left-4 flex items-center space-x-2">
            <span className="px-2.5 py-1 rounded bg-black/75 backdrop-blur-md border border-cyan-500/40 text-cyan-400 text-[10px] font-mono-telemetry font-bold tracking-wider">
              {currentImage.tag}
            </span>
            <span className="px-2.5 py-1 rounded bg-black/75 backdrop-blur-md border border-slate-700 text-slate-300 text-[10px] font-mono-telemetry">
              HIGH RESOLUTION OPTICAL FEED
            </span>
          </div>

          {/* Bottom Overlay Info Banner */}
          <div className="absolute bottom-4 left-4 right-4 p-3.5 rounded-xl bg-[#030712]/90 backdrop-blur-md border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p className="text-xs sm:text-sm font-display-telemetry font-semibold text-slate-100">
                {currentImage.caption}
              </p>
              <div className="flex items-center space-x-3 text-[10px] font-mono-telemetry text-slate-400 mt-0.5">
                <span>CREDIT: {currentImage.credit}</span>
                <span>•</span>
                <span className="text-cyan-400">AUTHENTICATED LAUNCH RECORD</span>
              </div>
            </div>

            <a
              href={currentImage.url}
              target="_blank"
              rel="noreferrer noopener"
              className="flex items-center space-x-1 px-2.5 py-1.5 rounded bg-slate-900 border border-slate-700 text-slate-300 hover:text-cyan-300 hover:border-cyan-500/50 text-xs font-mono-telemetry shrink-0 transition-colors"
            >
              <span>FULL RES</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Multiple Image Selector Thumbnails */}
      {images.length > 1 && (
        <div className="flex items-center space-x-3 overflow-x-auto pb-1">
          {images.map((img, idx) => (
            <button
              key={idx}
              onClick={() => {
                setActiveImageIndex(idx);
                setHasError(false);
              }}
              className={`relative rounded-xl overflow-hidden border-2 shrink-0 w-28 sm:w-36 h-20 transition-all ${
                activeImageIndex === idx
                  ? 'border-cyan-400 ring-2 ring-cyan-500/30 scale-105'
                  : 'border-slate-800 opacity-60 hover:opacity-100'
              }`}
            >
              <img
                src={img.url}
                alt={img.caption}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
              <span className="absolute bottom-1 left-1 right-1 text-[9px] font-mono-telemetry text-slate-300 truncate text-left block">
                {img.tag.split(' ')[0]}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
