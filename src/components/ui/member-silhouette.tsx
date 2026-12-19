import { useId } from "react";

interface MemberSilhouetteProps {
  featured?: boolean;
  className?: string;
}

export function MemberSilhouette({
  featured = false,
  className = "",
}: MemberSilhouetteProps) {
  const uid = useId();
  const bodyGradId = `sil-body-${uid}`;
  const sashGradId = `sil-sash-${uid}`;

  return (
    <div
      aria-hidden="true"
      className={`relative flex select-none items-end justify-center [mask-image:linear-gradient(to_bottom,black_84%,transparent_100%)] ${className}`}
    >
      <svg
        viewBox="0 0 240 300"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full drop-shadow-[0_14px_24px_rgba(11,19,43,0.18)]"
      >
        <defs>
          <linearGradient
            id={bodyGradId}
            x1="120"
            y1="26"
            x2="120"
            y2="300"
            gradientUnits="userSpaceOnUse"
          >
            <stop
              offset="0%"
              stopColor={featured ? "#0B132B" : "#1E293B"}
              stopOpacity="0.96"
            />
            <stop
              offset="75%"
              stopColor={featured ? "#162244" : "#334155"}
              stopOpacity="0.92"
            />
            <stop
              offset="100%"
              stopColor={featured ? "#0B132B" : "#1E293B"}
              stopOpacity="0.45"
            />
          </linearGradient>

          <linearGradient
            id={sashGradId}
            x1="70"
            y1="145"
            x2="178"
            y2="295"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#2563EB" stopOpacity={featured ? "0.95" : "0.7"} />
            <stop offset="100%" stopColor="#60A5FA" stopOpacity={featured ? "0.65" : "0.4"} />
          </linearGradient>
        </defs>

        {/* Subtle minimalist head */}
        <circle cx="120" cy="76" r="38" fill={`url(#${bodyGradId})`} />

        {/* Neck */}
        <path d="M106 111H134V134H106V111Z" fill={`url(#${bodyGradId})`} />

        {/* Tailored waist-up blazer & shoulders silhouette */}
        <path
          d="M42 298L48 188C50 156 72 134 102 131H138C168 134 190 156 192 188L198 298H42Z"
          fill={`url(#${bodyGradId})`}
        />

        {/* Inner shirt V-neck accent */}
        <path
          d="M103 132L120 176L137 132H103Z"
          fill="#FFFFFF"
          fillOpacity={featured ? "0.22" : "0.16"}
        />

        {/* Blazer lapel lines */}
        <path
          d="M95 133L118 184M145 133L122 184"
          stroke="#FFFFFF"
          strokeOpacity={featured ? "0.24" : "0.16"}
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        {/* Diagonal ZIEBAZOKA sash accent */}
        <path
          d="M78 136L96 132L173 298H151L78 136Z"
          fill={`url(#${sashGradId})`}
        />

        {/* Subtle badge dot on left chest */}
        <circle
          cx="154"
          cy="186"
          r="7"
          fill="#FFFFFF"
          fillOpacity={featured ? "0.28" : "0.18"}
        />
      </svg>
    </div>
  );
}
