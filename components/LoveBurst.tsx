'use client';

import { useEffect } from 'react';

/** «بحبك يا …» with hearts flying up, shown after the reader answers yes. */
export default function LoveBurst({
  name,
  fontCls,
  onClose,
}: {
  name: string;
  fontCls: string;
  onClose: () => void;
}) {
  useEffect(() => {
    const t = setTimeout(onClose, 7000);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#07090F] backdrop-blur-sm" onClick={onClose}>
      <div className="ny-glow pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute inset-0">
        {Array.from({ length: 18 }).map((_, i) => (
          <span
            key={i}
            className="ny-heart"
            style={{
              left: `${3 + ((i * 59) % 94)}%`,
              animationDelay: `${(i % 9) * 0.38}s`,
              fontSize: `${14 + (i % 5) * 6}px`,
            }}
          >
            ♥
          </span>
        ))}
      </div>
      <div className="ny-in relative px-6 text-center">
        <p className={`${fontCls} text-[46px] leading-[1.45] text-[#FBF1DE] drop-shadow-[0_2px_22px_rgba(224,176,74,0.45)] sm:text-[60px]`}>
          بحبك يا {name}
        </p>
        <p className="mt-4 text-[15px] text-cream/60">وسنة جديدة وأنا معاك</p>
      </div>
    </div>
  );
}
