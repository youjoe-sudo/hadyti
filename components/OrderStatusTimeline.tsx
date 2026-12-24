import { STATUS_FLOW } from '@/lib/brand';

type Props = {
  status: string;
  hasProof: boolean;
  compact?: boolean;
};

export default function OrderStatusTimeline({ status, hasProof, compact = false }: Props) {
  const currentIndex = STATUS_FLOW.findIndex((s) => s.id === status);

  return (
    <div className={compact ? 'relative pr-7' : 'relative pr-7'}>
      <div className="absolute bottom-2 right-[9px] top-2 w-px bg-white/10" />
      <div className={compact ? 'space-y-5' : 'space-y-7'}>
        {STATUS_FLOW.map((s, i) => {
          const done = i < currentIndex;
          const active = i === currentIndex;
          return (
            <div key={s.id} className="relative">
              <span
                className={`absolute -right-7 top-1 grid h-[19px] w-[19px] place-items-center rounded-full border-2 ${
                  done ? 'border-gold bg-gold' : active ? 'border-gold bg-navy' : 'border-white/15 bg-navy'
                }`}
              >
                {done && (
                  <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="#0C121E" strokeWidth="4" strokeLinecap="round">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                )}
                {active && <span className="h-1.5 w-1.5 rounded-full bg-gold" />}
              </span>
              <p className={`text-[14px] font-medium ${done || active ? 'text-cream' : 'text-cream/35'}`}>{s.label}</p>
              {active && (
                <p className="mt-1 text-[12px] leading-relaxed text-cream/40">
                  {status === 'new' && !hasProof && 'مستنيين تحويل المبلغ ورفع الصورة.'}
                  {status === 'new' && hasProof && 'وصلتنا صورة التحويل — بنراجعها دلوقتي.'}
                  {status === 'paid' && 'استلمنا الدفع، وبنبدأ نجهز الهدية.'}
                  {status === 'building' && 'بنشتغل على الهدية دلوقتي.'}
                  {status === 'ready' && 'الهدية جاهزة وهنبعتهالك على واتساب.'}
                  {status === 'delivered' && 'اتسلمت — نتمنى تعجبكم ♥'}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
