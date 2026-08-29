import React, { useState } from 'react';
import { Volume2, VolumeX, Check } from 'lucide-react';
import { audioService } from '../services/audioService';

export const AudioAutoplayUnlockBanner: React.FC = () => {
  const [unlocked, setUnlocked] = useState(false);

  const handleUnlock = () => {
    audioService.unlockAudio();
    audioService.playPreSessionAlert();
    setUnlocked(true);
    setTimeout(() => {
      setUnlocked(false);
    }, 3000);
  };

  if (unlocked) {
    return (
      <div className="fixed top-3 left-1/2 -translate-x-1/2 z-[99999] bg-emerald-600 text-white px-4 py-2 rounded-full text-xs font-black shadow-xl flex items-center gap-2 animate-bounce">
        <Check className="w-4 h-4" />
        <span>تم تفعيل التنبيهات والأصوات بنجاح 🔔</span>
      </div>
    );
  }

  return (
    <div className="fixed top-3 left-1/2 -translate-x-1/2 z-[99990] bg-slate-900/90 hover:bg-slate-900 text-amber-300 border border-amber-500/40 backdrop-blur-md px-4 py-2 rounded-full text-xs font-black shadow-xl flex items-center gap-3 transition-all hover:scale-105 cursor-pointer" dir="rtl" onClick={handleUnlock}>
      <Volume2 className="w-4 h-4 text-amber-400 animate-pulse" />
      <span>🔔 اضغط هنا لتفعيل التنبيهات والتصفيق الصوتي للمحاضرة</span>
      <button className="bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded-full text-[10px] font-black">
        تفعيل الآن
      </button>
    </div>
  );
};
