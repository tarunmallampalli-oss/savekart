export function HeroIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-md lg:max-w-none" aria-hidden>
      <div className="absolute inset-0 rounded-full bg-gradient-to-br from-green-200/60 via-emerald-100/40 to-orange-100/50 blur-3xl" />

      <div className="relative rounded-3xl border border-white/60 bg-white/70 p-6 shadow-2xl shadow-green-900/10 backdrop-blur-sm">
        <svg
          viewBox="0 0 400 360"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-auto w-full"
        >
          <rect x="20" y="40" width="360" height="300" rx="24" fill="#f0fdf4" />

          <circle cx="320" cy="70" r="36" fill="#dcfce7" />
          <circle cx="60" cy="300" r="28" fill="#ffedd5" />

          <path
            d="M120 120h160c8 0 14 6 14 14v120c0 8-6 14-14 14H120c-8 0-14-6-14-14V134c0-8 6-14 14-14z"
            fill="#16a34a"
            opacity="0.15"
          />
          <path
            d="M110 150h180l-16 130H126L110 150z"
            fill="#15803d"
            stroke="#166534"
            strokeWidth="3"
          />
          <path d="M100 150h200l-10 18H110l-10-18z" fill="#22c55e" />
          <circle cx="145" cy="285" r="14" fill="#14532d" />
          <circle cx="255" cy="285" r="14" fill="#14532d" />
          <rect x="145" y="278" width="110" height="8" rx="4" fill="#166534" />

          <rect x="150" y="95" width="48" height="62" rx="10" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2" />
          <circle cx="174" cy="118" r="10" fill="#fbbf24" />
          <rect x="210" y="88" width="40" height="70" rx="8" fill="#dbeafe" stroke="#3b82f6" strokeWidth="2" />
          <rect x="220" y="98" width="20" height="30" rx="4" fill="#93c5fd" />
          <ellipse cx="250" cy="108" rx="22" ry="28" fill="#fde68a" stroke="#f59e0b" strokeWidth="2" />
          <circle cx="285" cy="125" r="18" fill="#fecaca" stroke="#ef4444" strokeWidth="2" />
          <path d="M275 125h20M285 115v20" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />

          <rect x="135" y="175" width="55" height="40" rx="8" fill="#fff" stroke="#e5e7eb" strokeWidth="2" />
          <text x="162" y="200" textAnchor="middle" fill="#16a34a" fontSize="14" fontWeight="700">
            ₹70
          </text>
          <rect x="200" y="175" width="55" height="40" rx="8" fill="#fff" stroke="#e5e7eb" strokeWidth="2" />
          <text x="227" y="200" textAnchor="middle" fill="#ea580c" fontSize="14" fontWeight="700">
            ₹72
          </text>
          <rect x="265" y="175" width="55" height="40" rx="8" fill="#fff" stroke="#bbf7d0" strokeWidth="2" />
          <text x="292" y="200" textAnchor="middle" fill="#15803d" fontSize="14" fontWeight="700">
            ₹71
          </text>

          <rect x="155" y="235" width="150" height="44" rx="22" fill="#16a34a" />
          <text x="230" y="263" textAnchor="middle" fill="white" fontSize="15" fontWeight="700">
            Best Price Found
          </text>
        </svg>

        <div className="absolute -left-4 top-8 rounded-2xl border border-white/80 bg-white px-4 py-3 shadow-xl shadow-green-900/10">
          <p className="text-xs font-medium text-muted-foreground">Zepto</p>
          <p className="text-lg font-bold text-primary">₹832</p>
        </div>

        <div className="absolute -right-2 bottom-16 rounded-2xl border border-white/80 bg-white px-4 py-3 shadow-xl shadow-orange-900/10">
          <p className="text-xs font-medium text-muted-foreground">You save</p>
          <p className="text-lg font-bold text-secondary">₹24</p>
        </div>
      </div>
    </div>
  );
}
