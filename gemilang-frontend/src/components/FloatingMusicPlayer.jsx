import { useEffect, useRef, useState } from "react";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Repeat,
  ChevronDown,
  ChevronUp,
  Music2,
} from "lucide-react";

const TRACK = {
  title: "Gemilang",
  artist: "Perunggu",
  src: "/audio/gemilang-perunggu.mp3",
};

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export default function FloatingMusicPlayer() {
  const audioRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isLooping, setIsLooping] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.75);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = isMuted ? 0 : volume;
  }, [volume, isMuted]);

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      return;
    }

    setHasError(false);
    try {
      await audio.play();
    } catch {
      setIsPlaying(false);
      setHasError(true);
    }
  };

  const handleSeek = (e) => {
    const audio = audioRef.current;
    const nextTime = Number(e.target.value);
    if (!audio || !Number.isFinite(nextTime)) return;
    audio.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const progressPercent =
    duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  return (
    <aside
      aria-label="Pemutar musik Gemilang oleh Perunggu"
      className="fixed bottom-5 right-5 z-40 max-w-[calc(100vw-2.5rem)]"
    >
      {/* Persistent audio element stays mounted across minimize/expand & route changes */}
      <audio
        ref={audioRef}
        src={TRACK.src}
        preload="metadata"
        loop={isLooping}
        onLoadedMetadata={(e) => {
          setDuration(e.currentTarget.duration || 0);
          setHasError(false);
        }}
        onTimeUpdate={(e) => {
          setCurrentTime(e.currentTarget.currentTime || 0);
        }}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          if (!isLooping) setIsPlaying(false);
        }}
        onError={() => {
          setIsPlaying(false);
          setHasError(true);
        }}
      />

      {isCollapsed ? (
        <div className="flex items-center gap-2.5 pl-2 pr-2.5 py-2 rounded-full bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-popover">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? "Jeda lagu" : "Putar lagu Gemilang"}
            className="w-8 h-8 rounded-full bg-slate-900 text-white hover:bg-slate-800 active:scale-95 transition-all flex items-center justify-center shrink-0 cursor-pointer"
          >
            {isPlaying ? (
              <Pause className="w-3.5 h-3.5 fill-current" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsCollapsed(false)}
            className="flex items-center gap-2 min-w-0 text-left cursor-pointer"
          >
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 leading-tight truncate max-w-[120px]">
                {TRACK.title}
              </p>
              <p className="text-[10.5px] text-slate-500 leading-tight truncate max-w-[120px]">
                {TRACK.artist}
              </p>
            </div>
            {isPlaying && (
              <span
                aria-hidden="true"
                className="flex items-end gap-[2px] h-3 px-0.5"
              >
                <span className="music-eq-bar w-[2px] rounded-full bg-indigo-600" />
                <span className="music-eq-bar music-eq-bar-2 w-[2px] rounded-full bg-indigo-600" />
                <span className="music-eq-bar music-eq-bar-3 w-[2px] rounded-full bg-indigo-600" />
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsCollapsed(false)}
            aria-label="Perluas pemutar musik"
            title="Perluas pemutar musik"
            className="p-1 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <ChevronUp className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <div className="w-[296px] sm:w-[312px] rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-popover p-3.5">
          {/* Header Row: Artwork/Indicator + Track Info + Primary Actions */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0 relative overflow-hidden">
              {isPlaying ? (
                <div
                  aria-hidden="true"
                  className="flex items-end gap-[3px] h-4"
                >
                  <span className="music-eq-bar w-[2.5px] rounded-full bg-indigo-400" />
                  <span className="music-eq-bar music-eq-bar-2 w-[2.5px] rounded-full bg-white" />
                  <span className="music-eq-bar music-eq-bar-3 w-[2.5px] rounded-full bg-indigo-400" />
                </div>
              ) : (
                <Music2 className="w-4 h-4 text-slate-200" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p className="text-[13px] font-semibold text-slate-900 truncate leading-tight">
                  {TRACK.title}
                </p>
                {isPlaying && (
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 shrink-0" />
                )}
              </div>
              <p className="text-[11.5px] text-slate-500 truncate mt-0.5 leading-tight">
                {TRACK.artist}
              </p>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? "Jeda lagu" : "Putar lagu Gemilang"}
                title={isPlaying ? "Jeda" : "Putar"}
                className="w-8 h-8 rounded-full bg-slate-900 text-white hover:bg-slate-800 active:scale-95 transition-all flex items-center justify-center cursor-pointer"
              >
                {isPlaying ? (
                  <Pause className="w-3.5 h-3.5 fill-current" />
                ) : (
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setIsCollapsed(true)}
                aria-label="Perkecil pemutar musik"
                title="Perkecil"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-3">
            <input
              type="range"
              min={0}
              max={duration || 0}
              step={0.5}
              value={Math.min(currentTime, duration || 0)}
              onChange={handleSeek}
              disabled={!duration}
              aria-label="Posisi pemutaran lagu"
              className="music-range w-full h-1.5 rounded-full appearance-none cursor-pointer disabled:cursor-default"
              style={{
                background: `linear-gradient(to right, #0f172a 0%, #0f172a ${progressPercent}%, #e2e8f0 ${progressPercent}%, #e2e8f0 100%)`,
              }}
            />

            <div className="mt-1.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 text-[10.5px] text-slate-400 tabular-nums">
                <span>{formatTime(currentTime)}</span>
                <span>/</span>
                <span>{duration > 0 ? formatTime(duration) : "5:00"}</span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsLooping((v) => !v)}
                  aria-label={isLooping ? "Matikan ulang otomatis" : "Aktifkan ulang otomatis"}
                  aria-pressed={isLooping}
                  title={isLooping ? "Ulangi aktif" : "Ulangi nonaktif"}
                  className={`p-1 rounded-md transition-colors cursor-pointer ${
                    isLooping
                      ? "text-indigo-600 bg-indigo-50"
                      : "text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <Repeat className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setIsMuted((v) => !v)}
                  aria-label={isMuted ? "Aktifkan suara" : "Bisukan suara"}
                  title={isMuted ? "Aktifkan suara" : "Bisukan"}
                  className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX className="w-3.5 h-3.5 text-slate-500" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5" />
                  )}
                </button>

                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={isMuted ? 0 : volume}
                  onChange={(e) => {
                    const nextVol = Number(e.target.value);
                    setVolume(nextVol);
                    if (nextVol > 0 && isMuted) setIsMuted(false);
                  }}
                  aria-label="Volume musik"
                  className="music-range w-14 h-1 rounded-full appearance-none cursor-pointer"
                  style={{
                    background: `linear-gradient(to right, #475569 0%, #475569 ${(isMuted ? 0 : volume) * 100}%, #e2e8f0 ${(isMuted ? 0 : volume) * 100}%, #e2e8f0 100%)`,
                  }}
                />
              </div>
            </div>

            {hasError && (
              <p className="mt-1.5 text-[11px] text-rose-600">
                Audio tidak dapat diputar. Klik tombol putar lagi untuk mencoba ulang.
              </p>
            )}
          </div>
        </div>
      )}
    </aside>
  );
}
