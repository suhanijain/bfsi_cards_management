import React, { useState } from 'react';
import { MessageSquare, ChevronRight, Sparkles } from 'lucide-react';
import { SmoothImage } from './SmoothImage';

export interface DialogueTurn {
  speaker: string;
  role: string;
  line: string;
  side?: 'left' | 'right';
}

export interface ComicScene {
  id: string;
  label: string;
  dialogue: DialogueTurn[];
  takeaway: string;
}

export interface ComicDialoguePanelProps {
  image: string;
  imageAlt: string;
  title: string;
  scenes: ComicScene[];
}

export const ComicDialoguePanel: React.FC<ComicDialoguePanelProps> = ({
  image,
  imageAlt,
  title,
  scenes,
}) => {
  const [sceneIdx, setSceneIdx] = useState(0);

  const activeScene = scenes[sceneIdx] ?? scenes[0];

  const handleNext = () => {
    setSceneIdx((prev) => (prev + 1) % scenes.length);
  };

  return (
    <div className="bg-white border border-teal-200 rounded-xl overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch shadow-xs">
      {/* Left: Uniform 4:3 Illustration Boundary Template */}
      <div className="md:col-span-5 lg:col-span-4 bg-gradient-to-br from-cyan-50 via-teal-50/70 to-yellow-50/60 flex items-center justify-center p-3 border-b md:border-b-0 md:border-r border-teal-200">
        <SmoothImage
          src={image}
          alt={imageAlt}
          priority
          wrapperClassName="relative w-full max-w-[340px] aspect-[4/3] rounded-lg border border-teal-200 bg-white overflow-hidden flex items-center justify-center shadow-2xs"
          className="w-full h-full object-contain"
          fallback={
            <div className="w-full h-full bg-gradient-to-br from-teal-100 via-cyan-50 to-yellow-100 flex items-center justify-center p-4">
              <MessageSquare className="w-7 h-7 text-teal-700" />
            </div>
          }
        />
      </div>

      {/* Right: Aquamarine & Lemon Dialogue Deck */}
      <div className="md:col-span-7 lg:col-span-8 p-3.5 sm:p-4 flex flex-col justify-between gap-2.5 bg-gradient-to-br from-cyan-50/35 via-white to-yellow-50/35">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-teal-100">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-teal-700">Illustration FAQ</span>
            <span className="text-teal-300" aria-hidden="true">·</span>
            <h3 className="font-display text-sm font-bold text-slate-900">{title}</h3>
          </div>
          <div className="inline-flex flex-wrap items-center gap-1 bg-teal-50 p-0.5 rounded-lg border border-teal-200">
            {scenes.map((sc, idx) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => setSceneIdx(idx)}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  idx === sceneIdx
                    ? 'bg-teal-700 text-white shadow-xs'
                    : 'text-slate-700 hover:text-teal-950'
                }`}
              >
                {sc.label}
              </button>
            ))}
          </div>
        </div>

        {/* Speech Bubbles */}
        <div className="space-y-2">
          {activeScene.dialogue.map((turn, i) => {
            const isLeft = turn.side ? turn.side === 'left' : turn.speaker === 'Maya' || i % 2 === 0;
            return (
              <div
                key={i}
                className={`flex flex-col ${isLeft ? 'items-start' : 'items-end'}`}
              >
                <div
                  className={`max-w-[95%] rounded-xl px-3 py-2 text-xs leading-snug border ${
                    isLeft
                      ? 'bg-teal-50/90 border-teal-200 text-slate-900'
                      : 'bg-yellow-50/90 border-yellow-300 text-slate-900'
                  }`}
                >
                  <span
                    className={`font-display font-bold mr-1.5 ${
                      isLeft ? 'text-teal-800' : 'text-yellow-900'
                    }`}
                  >
                    {turn.speaker} ({turn.role}):
                  </span>
                  <span>{turn.line}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Takeaway + Next Beat */}
        <div className="pt-2 border-t border-teal-100 flex flex-wrap sm:flex-nowrap items-start sm:items-center justify-between gap-3">
          <div className="text-[11px] font-semibold text-slate-900 bg-yellow-100/90 border border-yellow-300 rounded-lg px-2.5 py-1.5 flex items-start gap-1.5 min-w-0 flex-1">
            <Sparkles className="w-3.5 h-3.5 text-teal-700 shrink-0 mt-0.5" />
            <span className="leading-snug">{activeScene.takeaway}</span>
          </div>
          {scenes.length > 1 && (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold text-teal-900 bg-teal-50 hover:bg-teal-100 border border-teal-300 rounded-lg shrink-0 whitespace-nowrap"
            >
              <span>Next FAQ</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
