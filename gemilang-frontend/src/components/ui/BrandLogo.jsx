export default function BrandLogo({ size = "md" }) {
  const isSmall = size === "sm";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        aria-hidden="true"
        className={`rounded-lg bg-slate-900 text-white inline-flex items-center justify-center shrink-0 shadow-card ring-1 ring-slate-900/10 ${
          isSmall ? "w-7 h-7" : "w-8 h-8"
        }`}
      >
        <svg
          viewBox="0 0 64 64"
          fill="none"
          className={isSmall ? "w-5 h-5" : "w-[22px] h-[22px]"}
        >
          <path
            d="M32 14C22.059 14 14 22.059 14 32C14 41.941 22.059 50 32 50C40.55 50 47.7 44.04 49.53 36.05H42.58C40.96 40.32 36.84 43.36 32 43.36C25.72 43.36 20.64 38.28 20.64 32C20.64 25.72 25.72 20.64 32 20.64C36 20.64 39.52 22.71 41.54 25.84L47.14 22.22C43.93 17.26 38.35 14 32 14Z"
            fill="currentColor"
          />
          <rect x="30.8" y="28.9" width="18.8" height="6.6" rx="1.4" fill="currentColor" />
          <circle cx="46.2" cy="17.8" r="4.2" fill="#818CF8" />
        </svg>
      </span>

      <span className="flex flex-col text-left leading-none">
        <span
          className={`font-semibold tracking-[-0.025em] text-slate-900 ${
            isSmall ? "text-[13.5px]" : "text-[14.5px]"
          }`}
        >
          GEMILANG
        </span>
        <span
          className={`font-medium text-slate-400 tracking-[-0.005em] mt-0.5 ${
            isSmall ? "text-[10px]" : "text-[10.5px]"
          }`}
        >
          by Gentahal
        </span>
      </span>
    </span>
  );
}
