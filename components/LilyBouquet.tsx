'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * A bouquet of lilies drawn as smooth vector paths (no cubes, no 3D library).
 * It stays invisible until the reader scrolls it into view, then every stem
 * draws and every flower opens in turn, and the whole bouquet turns slowly
 * on its own. Roughly 24 KB of SVG, no JS animation loop, and it stops
 * completely when the device asks for reduced motion.
 */
export default function LilyBouquet() {
  const box = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.3, rootMargin: '0px 0px -8% 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={box} className={`bq${shown ? ' bq-in' : ''}`}>
      <svg viewBox="0 0 440 480" role="img" aria-label="بوكيه لِليز" className="bq-svg">
        <defs>
        <radialGradient id="glow" cx="50%" cy="45%" r="55%"><stop offset="0%" stopColor="#E0B04A" stopOpacity="0.16"/><stop offset="45%" stopColor="#E0B04A" stopOpacity="0.06"/><stop offset="100%" stopColor="#E0B04A" stopOpacity="0"/></radialGradient>
        <radialGradient id="pb" cx="50%" cy="30%" r="80%"><stop offset="0%" stopColor="#FFFDF8"/><stop offset="62%" stopColor="#FBF1E2"/><stop offset="100%" stopColor="#EADCC6"/></radialGradient>
        <radialGradient id="pf" cx="50%" cy="35%" r="78%"><stop offset="0%" stopColor="#FFFFFF"/><stop offset="55%" stopColor="#FDF6EC"/><stop offset="100%" stopColor="#EFE2CC"/></radialGradient>
        <radialGradient id="core"><stop offset="0%" stopColor="#F6DFA6"/><stop offset="100%" stopColor="#C79B3C"/></radialGradient>
        <radialGradient id="anther"><stop offset="0%" stopColor="#F7E3B4"/><stop offset="100%" stopColor="#C79B3C"/></radialGradient>
        <linearGradient id="stemg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#7CA86E"/><stop offset="100%" stopColor="#4E7A4A"/></linearGradient>
        <linearGradient id="leafg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#8FB47A"/><stop offset="100%" stopColor="#4E7A4A"/></linearGradient>
        <linearGradient id="paperg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FBF5EA"/><stop offset="100%" stopColor="#E6D7C1"/></linearGradient>
        <linearGradient id="ribg" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#8E2436"/><stop offset="50%" stopColor="#C9495F"/><stop offset="100%" stopColor="#8E2436"/></linearGradient>
        </defs>
      <g className="bq-spin"><ellipse cx="220" cy="300" rx="205" ry="195" fill="url(#glow)"/><path className="bq-stem" pathLength="1" d="M220,420 Q186,312 152,162" stroke="url(#stemg)" stroke-width="3.6" fill="none" stroke-linecap="round"/>
      <path className="bq-stem" pathLength="1" d="M220,420 Q220,292 220,122" stroke="url(#stemg)" stroke-width="3.6" fill="none" stroke-linecap="round"/>
      <path className="bq-stem" pathLength="1" d="M220,420 Q254,310 288,158" stroke="url(#stemg)" stroke-width="3.6" fill="none" stroke-linecap="round"/>
      <path className="bq-stem" pathLength="1" d="M220,420 Q170,344 120,226" stroke="url(#stemg)" stroke-width="3.6" fill="none" stroke-linecap="round"/>
      <path className="bq-stem" pathLength="1" d="M220,420 Q203,335 186,208" stroke="url(#stemg)" stroke-width="3.6" fill="none" stroke-linecap="round"/>
      <path className="bq-stem" pathLength="1" d="M220,420 Q238,334 256,206" stroke="url(#stemg)" stroke-width="3.6" fill="none" stroke-linecap="round"/>
      <path className="bq-stem" pathLength="1" d="M220,420 Q271,343 322,224" stroke="url(#stemg)" stroke-width="3.6" fill="none" stroke-linecap="round"/>
      <path className="bq-stem" pathLength="1" d="M220,420 Q158,372 96,282" stroke="url(#stemg)" stroke-width="3.0" fill="none" stroke-linecap="round"/>
      <path className="bq-stem" pathLength="1" d="M220,420 Q189,369 158,276" stroke="url(#stemg)" stroke-width="3.0" fill="none" stroke-linecap="round"/>
      <path className="bq-stem" pathLength="1" d="M220,420 Q253,368 286,274" stroke="url(#stemg)" stroke-width="3.0" fill="none" stroke-linecap="round"/>
      <path className="bq-stem" pathLength="1" d="M220,420 Q284,371 348,280" stroke="url(#stemg)" stroke-width="3.0" fill="none" stroke-linecap="round"/>
      <path d="M104,340 C150,300 292,300 338,340 C330,382 306,430 272,458 C240,472 202,472 170,458 C136,430 112,382 104,340 Z" fill="url(#paperg)"/><path d="M104,340 C150,300 292,300 338,340 C320,352 280,332 220,332 C160,332 122,352 104,340 Z" fill="#FCF7EE" opacity="0.9"/><path d="M170,458 C202,472 240,472 272,458 C258,432 232,414 220,404 C208,414 184,432 170,458 Z" fill="#E4D6C0" opacity="0.5"/>
      <path d="M150,330 C146,298 113,276 90,269 C96,293 118,326 150,330 Z" fill="url(#leafg)"/>
      <path d="M292,326 C323,323 346,291 353,269 C330,275 297,295 292,326 Z" fill="url(#leafg)"/>
      <path d="M212,352 C221,328 205,302 191,290 C187,308 190,338 212,352 Z" fill="url(#leafg)"/>
      <path d="M250,344 C271,334 277,307 275,289 C260,299 244,321 250,344 Z" fill="url(#leafg)"/>
      <g className="bq-flower" style={{ animationDelay: '0.10s' }}>
      <path d="M152.0,151.0 C159.0,172.2 180.9,170.4 190.8,160.9 C186.7,147.8 168.3,135.8 152.0,151.0 Z" fill="url(#pb)"/>
      <path d="M152.0,151.0 C130.2,146.4 120.7,166.3 124.1,179.6 C137.4,182.6 157.1,172.7 152.0,151.0 Z" fill="url(#pb)"/>
      <path d="M152.0,151.0 C166.9,134.4 154.4,116.3 141.2,112.5 C131.9,122.6 130.7,144.5 152.0,151.0 Z" fill="url(#pb)"/>
      <path d="M152.0,153.0 C138.0,168.4 149.6,185.0 161.9,188.4 C170.7,179.1 171.9,158.9 152.0,153.0 Z" fill="url(#pf)"/>
      <path d="M153.2,157.3 Q154.1,173.4 161.9,188.4" stroke="#C9B79A" stroke-width="0.9" fill="none" opacity="0.5"/>
      <path d="M152.0,153.0 C145.7,133.2 125.5,135.0 116.3,143.9 C120.1,156.1 136.9,167.3 152.0,153.0 Z" fill="url(#pf)"/>
      <path d="M147.7,151.9 Q133.3,144.6 116.3,143.9" stroke="#C9B79A" stroke-width="0.9" fill="none" opacity="0.5"/>
      <path d="M152.0,153.0 C172.3,157.4 180.9,139.0 177.7,126.7 C165.3,123.8 147.1,132.8 152.0,153.0 Z" fill="url(#pf)"/>
      <path d="M155.1,149.8 Q168.7,141.0 177.7,126.7" stroke="#C9B79A" stroke-width="0.9" fill="none" opacity="0.5"/>
      <path d="M152.0,150.0 Q158.1,140.1 164.1,136.2" stroke="#C9A961" stroke-width="1.5" fill="none" opacity="0.85"/>
      <ellipse cx="164.1" cy="136.2" rx="2.6" ry="3.2" fill="url(#anther)"/>
      <path d="M152.0,150.0 Q160.8,144.3 169.6,144.6" stroke="#C9A961" stroke-width="1.5" fill="none" opacity="0.85"/>
      <ellipse cx="169.6" cy="144.6" rx="2.6" ry="3.2" fill="url(#anther)"/>
      <path d="M152.0,150.0 Q160.9,149.3 169.8,154.6" stroke="#C9A961" stroke-width="1.5" fill="none" opacity="0.85"/>
      <ellipse cx="169.8" cy="154.6" rx="2.6" ry="3.2" fill="url(#anther)"/>
      <ellipse cx="152.0" cy="153.0" rx="5.2" ry="4.4" fill="url(#core)"/>
      </g>
      <g className="bq-flower" style={{ animationDelay: '0.21s' }}>
      <path d="M220.0,111.0 C238.7,126.9 258.3,112.6 262.0,98.0 C250.7,88.1 226.5,87.3 220.0,111.0 Z" fill="url(#pb)"/>
      <path d="M220.0,111.0 C196.9,119.3 199.5,143.3 210.2,153.9 C224.5,149.0 237.2,128.5 220.0,111.0 Z" fill="url(#pb)"/>
      <path d="M220.0,111.0 C224.4,86.9 202.2,77.1 187.7,81.1 C184.8,95.9 196.3,117.2 220.0,111.0 Z" fill="url(#pb)"/>
      <path d="M220.0,113.0 C215.8,135.5 236.2,144.4 249.7,140.5 C252.5,126.8 242.1,107.1 220.0,113.0 Z" fill="url(#pf)"/>
      <path d="M223.6,116.3 Q233.7,131.0 249.7,140.5" stroke="#C9B79A" stroke-width="0.9" fill="none" opacity="0.5"/>
      <path d="M220.0,113.0 C202.7,98.1 184.7,111.3 181.3,125.0 C191.8,134.3 214.1,135.1 220.0,113.0 Z" fill="url(#pf)"/>
      <path d="M215.4,114.4 Q197.6,115.9 181.3,125.0" stroke="#C9B79A" stroke-width="0.9" fill="none" opacity="0.5"/>
      <path d="M220.0,113.0 C241.6,105.5 239.1,83.3 229.0,73.5 C215.7,78.0 203.8,96.9 220.0,113.0 Z" fill="url(#pf)"/>
      <path d="M221.1,108.3 Q228.7,92.1 229.0,73.5" stroke="#C9B79A" stroke-width="0.9" fill="none" opacity="0.5"/>
      <path d="M220.0,110.0 Q221.7,97.0 223.4,90.1" stroke="#C9A961" stroke-width="1.5" fill="none" opacity="0.85"/>
      <ellipse cx="223.4" cy="90.1" rx="2.6" ry="3.2" fill="url(#anther)"/>
      <path d="M220.0,110.0 Q226.7,99.4 233.4,94.8" stroke="#C9A961" stroke-width="1.5" fill="none" opacity="0.85"/>
      <ellipse cx="233.4" cy="94.8" rx="2.6" ry="3.2" fill="url(#anther)"/>
      <path d="M220.0,110.0 Q229.7,104.0 239.3,104.0" stroke="#C9A961" stroke-width="1.5" fill="none" opacity="0.85"/>
      <ellipse cx="239.3" cy="104.0" rx="2.6" ry="3.2" fill="url(#anther)"/>
      <ellipse cx="220.0" cy="113.0" rx="5.7" ry="4.8" fill="url(#core)"/>
      </g>
      <g className="bq-flower" style={{ animationDelay: '0.32s' }}>
      <path d="M288.0,147.0 C298.1,166.9 319.5,161.9 327.8,151.0 C321.8,138.7 301.8,129.5 288.0,147.0 Z" fill="url(#pb)"/>
      <path d="M288.0,147.0 C265.7,145.8 259.4,166.8 264.6,179.5 C278.3,180.4 296.3,167.7 288.0,147.0 Z" fill="url(#pb)"/>
      <path d="M288.0,147.0 C300.2,128.3 285.1,112.3 271.6,110.5 C263.9,121.9 265.9,143.8 288.0,147.0 Z" fill="url(#pb)"/>
      <path d="M288.0,149.0 C276.5,166.3 290.5,181.0 303.1,182.5 C310.4,172.0 308.6,151.8 288.0,149.0 Z" fill="url(#pf)"/>
      <path d="M289.8,153.0 Q293.1,168.9 303.1,182.5" stroke="#C9A2A8" stroke-width="0.9" fill="none" opacity="0.5"/>
      <path d="M288.0,149.0 C278.8,130.4 259.1,135.1 251.4,145.3 C256.9,156.8 275.3,165.4 288.0,149.0 Z" fill="url(#pf)"/>
      <path d="M283.6,148.6 Q268.2,143.5 251.4,145.3" stroke="#C9A2A8" stroke-width="0.9" fill="none" opacity="0.5"/>
      <path d="M288.0,149.0 C308.7,150.3 314.5,130.9 309.5,119.1 C296.8,118.1 280.2,129.8 288.0,149.0 Z" fill="url(#pf)"/>
      <path d="M290.6,145.4 Q302.7,134.6 309.5,119.1" stroke="#C9A2A8" stroke-width="0.9" fill="none" opacity="0.5"/>
      <path d="M288.0,146.0 Q293.0,135.3 297.9,130.5" stroke="#C9A961" stroke-width="1.5" fill="none" opacity="0.85"/>
      <ellipse cx="297.9" cy="130.5" rx="2.6" ry="3.2" fill="url(#anther)"/>
      <path d="M288.0,146.0 Q296.3,139.0 304.6,138.0" stroke="#C9A961" stroke-width="1.5" fill="none" opacity="0.85"/>
      <ellipse cx="304.6" cy="138.0" rx="2.6" ry="3.2" fill="url(#anther)"/>
      <path d="M288.0,146.0 Q297.2,143.9 306.3,147.8" stroke="#C9A961" stroke-width="1.5" fill="none" opacity="0.85"/>
      <ellipse cx="306.3" cy="147.8" rx="2.6" ry="3.2" fill="url(#anther)"/>
      <ellipse cx="288.0" cy="149.0" rx="5.2" ry="4.4" fill="url(#core)"/>
      </g>
      <g className="bq-flower" style={{ animationDelay: '0.43s' }}>
      <path d="M120.0,215.0 C120.4,235.1 139.7,239.4 150.7,233.8 C150.6,221.5 138.1,206.2 120.0,215.0 Z" fill="url(#pb)"/>
      <path d="M120.0,215.0 C102.4,205.3 89.1,219.9 88.4,232.2 C99.1,238.3 118.6,235.0 120.0,215.0 Z" fill="url(#pb)"/>
      <path d="M120.0,215.0 C137.2,204.7 131.3,185.8 121.0,179.0 C110.3,185.2 103.4,203.8 120.0,215.0 Z" fill="url(#pb)"/>
      <path d="M120.0,217.0 C103.9,226.5 109.5,243.9 119.1,250.1 C129.1,244.4 135.6,227.4 120.0,217.0 Z" fill="url(#pf)"/>
      <path d="M119.9,221.0 Q116.4,235.1 119.1,250.1" stroke="#C9B79A" stroke-width="0.9" fill="none" opacity="0.5"/>
      <path d="M120.0,217.0 C119.8,198.3 102.0,194.4 91.8,199.7 C91.7,211.2 103.2,225.3 120.0,217.0 Z" fill="url(#pf)"/>
      <path d="M116.6,214.9 Q106.1,204.8 91.8,199.7" stroke="#C9B79A" stroke-width="0.9" fill="none" opacity="0.5"/>
      <path d="M120.0,217.0 C136.3,226.2 148.6,212.7 149.1,201.2 C139.2,195.4 121.2,198.3 120.0,217.0 Z" fill="url(#pf)"/>
      <path d="M123.5,215.1 Q137.5,211.1 149.1,201.2" stroke="#C9B79A" stroke-width="0.9" fill="none" opacity="0.5"/>
      <path d="M120.0,214.0 Q127.1,206.7 134.1,205.3" stroke="#C9A961" stroke-width="1.5" fill="none" opacity="0.85"/>
      <ellipse cx="134.1" cy="205.3" rx="2.6" ry="3.2" fill="url(#anther)"/>
      <path d="M120.0,214.0 Q128.3,211.0 136.6,214.0" stroke="#C9A961" stroke-width="1.5" fill="none" opacity="0.85"/>
      <ellipse cx="136.6" cy="214.0" rx="2.6" ry="3.2" fill="url(#anther)"/>
      <path d="M120.0,214.0 Q127.1,215.3 134.1,222.7" stroke="#C9A961" stroke-width="1.5" fill="none" opacity="0.85"/>
      <ellipse cx="134.1" cy="222.7" rx="2.6" ry="3.2" fill="url(#anther)"/>
      <ellipse cx="120.0" cy="217.0" rx="4.7" ry="4.0" fill="url(#core)"/>
      </g>
      <g className="bq-flower" style={{ animationDelay: '0.54s' }}>
      <path d="M186.0,197.0 C197.9,217.8 220.6,211.3 228.9,199.1 C221.8,186.2 199.9,177.5 186.0,197.0 Z" fill="url(#pb)"/>
      <path d="M186.0,197.0 C162.0,196.9 156.3,219.8 162.7,233.1 C177.4,233.4 196.0,218.8 186.0,197.0 Z" fill="url(#pb)"/>
      <path d="M186.0,197.0 C198.1,176.3 181.1,159.9 166.4,158.7 C158.8,171.3 162.1,194.7 186.0,197.0 Z" fill="url(#pb)"/>
      <path d="M186.0,199.0 C174.6,218.2 190.4,233.2 204.0,234.2 C211.2,222.5 208.3,200.9 186.0,199.0 Z" fill="url(#pf)"/>
      <path d="M188.2,203.2 Q192.6,220.1 204.0,234.2" stroke="#C9A2A8" stroke-width="0.9" fill="none" opacity="0.5"/>
      <path d="M186.0,199.0 C175.1,179.5 154.2,185.7 146.5,197.0 C153.0,209.1 173.2,217.3 186.0,199.0 Z" fill="url(#pf)"/>
      <path d="M181.3,198.8 Q164.5,194.1 146.5,197.0" stroke="#C9A2A8" stroke-width="0.9" fill="none" opacity="0.5"/>
      <path d="M186.0,199.0 C208.3,199.3 213.5,178.1 207.5,165.8 C193.8,165.4 176.5,178.8 186.0,199.0 Z" fill="url(#pf)"/>
      <path d="M188.6,195.0 Q201.0,182.8 207.5,165.8" stroke="#C9A2A8" stroke-width="0.9" fill="none" opacity="0.5"/>
      <path d="M186.0,196.0 Q190.9,184.4 195.8,178.8" stroke="#C9A961" stroke-width="1.5" fill="none" opacity="0.85"/>
      <ellipse cx="195.8" cy="178.8" rx="2.6" ry="3.2" fill="url(#anther)"/>
      <path d="M186.0,196.0 Q194.7,188.3 203.4,186.5" stroke="#C9A961" stroke-width="1.5" fill="none" opacity="0.85"/>
      <ellipse cx="203.4" cy="186.5" rx="2.6" ry="3.2" fill="url(#anther)"/>
      <path d="M186.0,196.0 Q195.9,193.5 205.8,197.0" stroke="#C9A961" stroke-width="1.5" fill="none" opacity="0.85"/>
      <ellipse cx="205.8" cy="197.0" rx="2.6" ry="3.2" fill="url(#anther)"/>
      <ellipse cx="186.0" cy="199.0" rx="5.6" ry="4.7" fill="url(#core)"/>
      </g>
      <g className="bq-flower" style={{ animationDelay: '0.65s' }}>
      <path d="M256.0,195.0 C261.2,218.4 284.8,218.9 296.4,209.7 C293.4,195.3 275.0,180.4 256.0,195.0 Z" fill="url(#pb)"/>
      <path d="M256.0,195.0 C233.1,187.8 220.9,208.0 223.0,222.6 C237.0,227.2 259.1,218.8 256.0,195.0 Z" fill="url(#pb)"/>
      <path d="M256.0,195.0 C273.7,178.8 262.3,158.1 248.6,152.6 C237.6,162.4 233.9,185.8 256.0,195.0 Z" fill="url(#pb)"/>
      <path d="M256.0,197.0 C239.4,212.0 250.0,231.0 262.8,236.0 C273.2,226.9 276.7,205.4 256.0,197.0 Z" fill="url(#pf)"/>
      <path d="M256.8,201.7 Q256.0,219.1 262.8,236.0" stroke="#C9B79A" stroke-width="0.9" fill="none" opacity="0.5"/>
      <path d="M256.0,197.0 C251.3,175.2 229.5,174.9 218.8,183.4 C221.5,196.9 238.4,210.7 256.0,197.0 Z" fill="url(#pf)"/>
      <path d="M251.5,195.4 Q236.9,186.0 218.8,183.4" stroke="#C9B79A" stroke-width="0.9" fill="none" opacity="0.5"/>
      <path d="M256.0,197.0 C277.2,203.9 288.4,185.2 286.3,171.6 C273.3,167.2 253.0,174.9 256.0,197.0 Z" fill="url(#pf)"/>
      <path d="M259.6,194.0 Q275.1,185.9 286.3,171.6" stroke="#C9B79A" stroke-width="0.9" fill="none" opacity="0.5"/>
      <path d="M256.0,194.0 Q263.2,184.3 270.5,180.5" stroke="#C9A961" stroke-width="1.5" fill="none" opacity="0.85"/>
      <ellipse cx="270.5" cy="180.5" rx="2.6" ry="3.2" fill="url(#anther)"/>
      <path d="M256.0,194.0 Q265.7,189.0 275.4,190.1" stroke="#C9A961" stroke-width="1.5" fill="none" opacity="0.85"/>
      <ellipse cx="275.4" cy="190.1" rx="2.6" ry="3.2" fill="url(#anther)"/>
      <path d="M256.0,194.0 Q265.3,194.4 274.6,200.8" stroke="#C9A961" stroke-width="1.5" fill="none" opacity="0.85"/>
      <ellipse cx="274.6" cy="200.8" rx="2.6" ry="3.2" fill="url(#anther)"/>
      <ellipse cx="256.0" cy="197.0" rx="5.6" ry="4.7" fill="url(#core)"/>
      </g>
      <g className="bq-flower" style={{ animationDelay: '0.76s' }}>
      <path d="M322.0,213.0 C335.9,227.4 353.0,217.4 357.3,205.8 C348.8,196.9 329.2,194.3 322.0,213.0 Z" fill="url(#pb)"/>
      <path d="M322.0,213.0 C302.5,217.9 302.7,237.7 310.6,247.1 C322.6,244.3 334.6,228.6 322.0,213.0 Z" fill="url(#pb)"/>
      <path d="M322.0,213.0 C327.5,193.7 310.3,183.9 298.2,186.0 C294.6,197.8 302.2,216.1 322.0,213.0 Z" fill="url(#pb)"/>
      <path d="M322.0,215.0 C316.7,232.9 332.6,241.9 343.9,239.8 C347.3,228.9 340.4,212.0 322.0,215.0 Z" fill="url(#pf)"/>
      <path d="M324.6,218.0 Q331.7,230.7 343.9,239.8" stroke="#C9B79A" stroke-width="0.9" fill="none" opacity="0.5"/>
      <path d="M322.0,215.0 C309.1,201.4 293.4,210.8 289.5,221.6 C297.3,230.0 315.4,232.5 322.0,215.0 Z" fill="url(#pf)"/>
      <path d="M318.1,215.8 Q303.5,215.5 289.5,221.6" stroke="#C9B79A" stroke-width="0.9" fill="none" opacity="0.5"/>
      <path d="M322.0,215.0 C340.2,210.6 339.9,192.4 332.5,183.6 C321.3,186.1 310.1,200.5 322.0,215.0 Z" fill="url(#pf)"/>
      <path d="M323.3,211.2 Q330.8,198.7 332.5,183.6" stroke="#C9B79A" stroke-width="0.9" fill="none" opacity="0.5"/>
      <path d="M322.0,212.0 Q324.2,201.0 326.4,196.0" stroke="#C9A961" stroke-width="1.5" fill="none" opacity="0.85"/>
      <ellipse cx="326.4" cy="196.0" rx="2.6" ry="3.2" fill="url(#anther)"/>
      <path d="M322.0,212.0 Q328.1,203.4 334.1,200.7" stroke="#C9A961" stroke-width="1.5" fill="none" opacity="0.85"/>
      <ellipse cx="334.1" cy="200.7" rx="2.6" ry="3.2" fill="url(#anther)"/>
      <path d="M322.0,212.0 Q330.1,207.4 338.2,208.7" stroke="#C9A961" stroke-width="1.5" fill="none" opacity="0.85"/>
      <ellipse cx="338.2" cy="208.7" rx="2.6" ry="3.2" fill="url(#anther)"/>
      <ellipse cx="322.0" cy="215.0" rx="4.7" ry="4.0" fill="url(#core)"/>
      </g>
      <g className="bq-flower" style={{ animationDelay: '0.87s' }}>
      <path d="M96.0,271.0 C98.8,287.5 115.3,288.6 123.6,282.7 C122.1,272.5 109.8,261.5 96.0,271.0 Z" fill="url(#pb)"/>
      <path d="M96.0,271.0 C80.3,265.2 71.1,278.9 72.1,289.1 C81.6,292.8 97.3,287.7 96.0,271.0 Z" fill="url(#pb)"/>
      <path d="M96.0,271.0 C108.9,260.3 101.6,245.5 92.3,241.2 C84.3,247.7 80.9,263.8 96.0,271.0 Z" fill="url(#pb)"/>
      <path d="M96.0,273.0 C83.9,282.8 90.7,296.5 99.4,300.4 C106.9,294.5 110.1,279.6 96.0,273.0 Z" fill="url(#pf)"/>
      <path d="M96.4,276.3 Q95.3,288.4 99.4,300.4" stroke="#C9A2A8" stroke-width="0.9" fill="none" opacity="0.5"/>
      <path d="M96.0,273.0 C93.5,257.6 78.3,256.6 70.6,262.3 C72.0,271.7 83.2,281.9 96.0,273.0 Z" fill="url(#pf)"/>
      <path d="M92.9,271.7 Q83.0,264.7 70.6,262.3" stroke="#C9A2A8" stroke-width="0.9" fill="none" opacity="0.5"/>
      <path d="M96.0,273.0 C110.6,278.5 119.0,265.9 118.0,256.4 C109.1,252.8 94.6,257.5 96.0,273.0 Z" fill="url(#pf)"/>
      <path d="M98.6,271.0 Q109.7,266.0 118.0,256.4" stroke="#C9A2A8" stroke-width="0.9" fill="none" opacity="0.5"/>
      <path d="M96.0,270.0 Q101.3,262.6 106.6,261.1" stroke="#C9A961" stroke-width="1.5" fill="none" opacity="0.85"/>
      <ellipse cx="106.6" cy="261.1" rx="2.6" ry="3.2" fill="url(#anther)"/>
      <path d="M96.0,270.0 Q102.8,266.0 109.6,267.9" stroke="#C9A961" stroke-width="1.5" fill="none" opacity="0.85"/>
      <ellipse cx="109.6" cy="267.9" rx="2.6" ry="3.2" fill="url(#anther)"/>
      <path d="M96.0,270.0 Q102.4,269.7 108.7,275.4" stroke="#C9A961" stroke-width="1.5" fill="none" opacity="0.85"/>
      <ellipse cx="108.7" cy="275.4" rx="2.6" ry="3.2" fill="url(#anther)"/>
      <ellipse cx="96.0" cy="273.0" rx="3.9" ry="3.3" fill="url(#core)"/>
      </g>
      <g className="bq-flower" style={{ animationDelay: '0.98s' }}>
      <path d="M158.0,265.0 C165.7,282.3 184.1,279.0 191.6,270.1 C187.0,259.4 170.5,250.7 158.0,265.0 Z" fill="url(#pb)"/>
      <path d="M158.0,265.0 C139.1,263.0 132.9,280.6 136.8,291.6 C148.4,293.0 164.1,282.9 158.0,265.0 Z" fill="url(#pb)"/>
      <path d="M158.0,265.0 C169.2,249.7 157.0,235.4 145.6,233.3 C138.6,242.7 139.4,261.3 158.0,265.0 Z" fill="url(#pb)"/>
      <path d="M158.0,267.0 C147.5,281.2 158.7,294.3 169.4,296.1 C176.0,287.5 175.4,270.3 158.0,267.0 Z" fill="url(#pf)"/>
      <path d="M159.4,270.5 Q161.5,284.1 169.4,296.1" stroke="#C9B79A" stroke-width="0.9" fill="none" opacity="0.5"/>
      <path d="M158.0,267.0 C151.0,250.8 134.0,254.0 127.1,262.3 C131.3,272.3 146.5,280.4 158.0,267.0 Z" fill="url(#pf)"/>
      <path d="M154.3,266.4 Q141.4,261.5 127.1,262.3" stroke="#C9B79A" stroke-width="0.9" fill="none" opacity="0.5"/>
      <path d="M158.0,267.0 C175.5,269.0 181.2,252.7 177.5,242.6 C166.8,241.2 152.2,250.3 158.0,267.0 Z" fill="url(#pf)"/>
      <path d="M160.3,264.1 Q171.1,255.4 177.5,242.6" stroke="#C9B79A" stroke-width="0.9" fill="none" opacity="0.5"/>
      <path d="M158.0,264.0 Q162.5,254.6 167.1,251.3" stroke="#C9A961" stroke-width="1.5" fill="none" opacity="0.85"/>
      <ellipse cx="167.1" cy="251.3" rx="2.6" ry="3.2" fill="url(#anther)"/>
      <path d="M158.0,264.0 Q165.2,258.0 172.4,257.9" stroke="#C9A961" stroke-width="1.5" fill="none" opacity="0.85"/>
      <ellipse cx="172.4" cy="257.9" rx="2.6" ry="3.2" fill="url(#anther)"/>
      <path d="M158.0,264.0 Q165.7,262.2 173.5,266.3" stroke="#C9A961" stroke-width="1.5" fill="none" opacity="0.85"/>
      <ellipse cx="173.5" cy="266.3" rx="2.6" ry="3.2" fill="url(#anther)"/>
      <ellipse cx="158.0" cy="267.0" rx="4.4" ry="3.7" fill="url(#core)"/>
      </g>
      <g className="bq-flower" style={{ animationDelay: '1.09s' }}>
      <path d="M286.0,263.0 C287.3,281.9 305.7,285.1 315.8,279.3 C315.2,267.7 302.6,253.9 286.0,263.0 Z" fill="url(#pb)"/>
      <path d="M286.0,263.0 C269.0,254.7 257.0,269.0 257.0,280.7 C267.3,286.0 285.6,282.0 286.0,263.0 Z" fill="url(#pb)"/>
      <path d="M286.0,263.0 C301.7,252.4 295.2,234.9 285.2,229.0 C275.4,235.4 269.8,253.2 286.0,263.0 Z" fill="url(#pb)"/>
      <path d="M286.0,265.0 C271.3,274.7 277.3,290.9 286.7,296.3 C295.9,290.4 301.2,274.0 286.0,265.0 Z" fill="url(#pf)"/>
      <path d="M286.1,268.8 Q283.4,282.3 286.7,296.3" stroke="#C9A2A8" stroke-width="0.9" fill="none" opacity="0.5"/>
      <path d="M286.0,265.0 C284.9,247.4 267.9,244.6 258.5,250.0 C259.0,260.8 270.6,273.6 286.0,265.0 Z" fill="url(#pf)"/>
      <path d="M282.7,263.2 Q272.3,254.1 258.5,250.0" stroke="#C9A2A8" stroke-width="0.9" fill="none" opacity="0.5"/>
      <path d="M286.0,265.0 C301.8,272.9 312.7,259.6 312.7,248.7 C303.1,243.7 286.2,247.3 286.0,265.0 Z" fill="url(#pf)"/>
      <path d="M289.2,263.0 Q302.2,258.6 312.7,248.7" stroke="#C9A2A8" stroke-width="0.9" fill="none" opacity="0.5"/>
      <path d="M286.0,262.0 Q292.5,254.6 298.9,253.2" stroke="#C9A961" stroke-width="1.5" fill="none" opacity="0.85"/>
      <ellipse cx="298.9" cy="253.2" rx="2.6" ry="3.2" fill="url(#anther)"/>
      <path d="M286.0,262.0 Q293.8,258.6 301.6,261.2" stroke="#C9A961" stroke-width="1.5" fill="none" opacity="0.85"/>
      <ellipse cx="301.6" cy="261.2" rx="2.6" ry="3.2" fill="url(#anther)"/>
      <path d="M286.0,262.0 Q292.9,262.7 299.7,269.5" stroke="#C9A961" stroke-width="1.5" fill="none" opacity="0.85"/>
      <ellipse cx="299.7" cy="269.5" rx="2.6" ry="3.2" fill="url(#anther)"/>
      <ellipse cx="286.0" cy="265.0" rx="4.4" ry="3.7" fill="url(#core)"/>
      </g>
      <g className="bq-flower" style={{ animationDelay: '1.20s' }}>
      <path d="M348.0,269.0 C355.5,283.9 371.6,280.2 377.9,272.0 C373.3,262.8 358.4,255.9 348.0,269.0 Z" fill="url(#pb)"/>
      <path d="M348.0,269.0 C331.3,268.1 326.5,283.9 330.5,293.4 C340.7,294.1 354.2,284.5 348.0,269.0 Z" fill="url(#pb)"/>
      <path d="M348.0,269.0 C357.2,255.0 345.9,243.0 335.7,241.7 C329.9,250.2 331.4,266.6 348.0,269.0 Z" fill="url(#pb)"/>
      <path d="M348.0,271.0 C339.4,284.0 349.8,295.0 359.3,296.2 C364.8,288.3 363.4,273.1 348.0,271.0 Z" fill="url(#pf)"/>
      <path d="M349.4,274.0 Q351.8,285.9 359.3,296.2" stroke="#C9B79A" stroke-width="0.9" fill="none" opacity="0.5"/>
      <path d="M348.0,271.0 C341.1,257.0 326.3,260.6 320.5,268.2 C324.7,276.9 338.4,283.3 348.0,271.0 Z" fill="url(#pf)"/>
      <path d="M344.7,270.7 Q333.2,266.9 320.5,268.2" stroke="#C9B79A" stroke-width="0.9" fill="none" opacity="0.5"/>
      <path d="M348.0,271.0 C363.6,272.0 367.9,257.4 364.1,248.6 C354.6,247.8 342.1,256.6 348.0,271.0 Z" fill="url(#pf)"/>
      <path d="M349.9,268.3 Q359.0,260.2 364.1,248.6" stroke="#C9B79A" stroke-width="0.9" fill="none" opacity="0.5"/>
      <path d="M348.0,268.0 Q351.7,259.2 355.5,256.4" stroke="#C9A961" stroke-width="1.5" fill="none" opacity="0.85"/>
      <ellipse cx="355.5" cy="256.4" rx="2.6" ry="3.2" fill="url(#anther)"/>
      <path d="M348.0,268.0 Q354.2,262.0 360.4,262.0" stroke="#C9A961" stroke-width="1.5" fill="none" opacity="0.85"/>
      <ellipse cx="360.4" cy="262.0" rx="2.6" ry="3.2" fill="url(#anther)"/>
      <path d="M348.0,268.0 Q354.9,265.7 361.7,269.4" stroke="#C9A961" stroke-width="1.5" fill="none" opacity="0.85"/>
      <ellipse cx="361.7" cy="269.4" rx="2.6" ry="3.2" fill="url(#anther)"/>
      <ellipse cx="348.0" cy="271.0" rx="3.9" ry="3.3" fill="url(#core)"/>
      </g>
      <path d="M156,430 C184,422 256,422 284,430 L282,446 C254,438 186,438 158,446 Z" fill="url(#ribg)"/><path d="M206,432 C190,418 188,404 200,400 C212,396 221,408 220,424 Z" fill="url(#ribg)"/><path d="M234,432 C250,418 252,404 240,400 C228,396 219,408 220,424 Z" fill="url(#ribg)"/><circle cx="220" cy="427" r="6" fill="#8E2436"/><path d="M214,440 C208,456 200,464 192,472" stroke="#A8324A" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.9"/><path d="M226,440 C232,456 240,464 248,472" stroke="#A8324A" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.9"/></g>
      </svg>
      <p className="bq-cap">بوكيه لِليز</p>
    </div>
  );
}
