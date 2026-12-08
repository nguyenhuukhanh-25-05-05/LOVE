import { ChevronRight, Droplets } from 'lucide-react';
import { useMemo } from 'react';
import { PeriodRecord, PeriodSummary } from '../types';

function formatShortDate(value?: string) {
  if (!value) return '--';
  const [, month, day] = value.split('-');
  return `${month}/${day}`;
}

function getPeriodStatus(summary: PeriodSummary | null) {
  if (!summary || summary.recordCount === 0) {
    return {
      title: 'Ghi lại chu kỳ đầu tiên',
      detail: 'Cùng nhau quan tâm đến những tín hiệu nhỏ mỗi tháng',
      badge: 'Chưa ghi',
    };
  }
  if (summary.isInPeriod) {
    return {
      title: `Ngày ${summary.currentDay || 1} của kỳ kinh`,
      detail: `Dự kiến kết thúc vào khoảng ${formatShortDate(summary.predictedEndDate || summary.latestEndDate)}`,
      badge: 'Đang tiến hành',
    };
  }
  if (summary.daysUntilNext === undefined) {
    return {
      title: 'Chờ thêm dữ liệu',
      detail: 'Có thêm dữ liệu sẽ giúp dự đoán chính xác hơn',
      badge: 'Dự đoán',
    };
  }
  return {
    title: summary.daysUntilNext < 0 ? 'có thể đang đến gần' : `Ước tính còn ${summary.daysUntilNext} ngày nữa`,
    detail: `Bắt đầu vào khoảng ${formatShortDate(summary.predictedStartDate)}, trung bình ${summary.averageCycleDays} ngày`,
    badge: summary.daysUntilNext <= 3 && summary.daysUntilNext >= 0 ? 'cần được chăm sóc' : 'Dự báo',
  };
}

export default function PeriodAssistant({
  records,
  summary,
  onOpen,
}: {
  records: PeriodRecord[];
  summary: PeriodSummary | null;
  onOpen: () => void;
}) {
  const status = useMemo(() => getPeriodStatus(summary), [summary]);

  return (
    <section className="mb-6">
      <button
        type="button"
        onClick={onOpen}
        className="relative w-full overflow-hidden rounded-[28px] border border-rose-100/80 bg-gradient-to-br from-white via-rose-50 to-pink-100/70 p-5 text-left shadow-sm"
      >
        <div className="absolute -right-8 -top-10 h-28 w-28 rounded-full bg-rose-200/40 blur-2xl" />
        <div className="relative flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-3xl bg-rose-500 text-white shadow-lg shadow-rose-200">
              <Droplets size={22} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-rose-400">Theo dõi chu kỳ</p>
                <span className="rounded-full bg-white/80 px-2 py-0.5 text-[9px] font-black text-rose-500">{status.badge}</span>
              </div>
              <h2 className="mt-1 text-lg font-black text-gray-800">{status.title}</h2>
              <p className="mt-1 text-xs font-bold leading-relaxed text-gray-500">{status.detail}</p>
            </div>
          </div>
          <ChevronRight className="mt-2 shrink-0 text-rose-400" size={18} />
        </div>

        <div className="relative mt-4 grid grid-cols-3 gap-2">
          <div className="rounded-2xl bg-white/70 px-3 py-2">
            <p className="text-[9px] font-black text-gray-400">Gần đây</p>
            <p className="mt-1 text-sm font-black text-gray-700">{formatShortDate(summary?.latestStartDate)}</p>
          </div>
          <div className="rounded-2xl bg-white/70 px-3 py-2">
            <p className="text-[9px] font-black text-gray-400">lần sau</p>
            <p className="mt-1 text-sm font-black text-gray-700">{formatShortDate(summary?.predictedStartDate)}</p>
          </div>
          <div className="rounded-2xl bg-white/70 px-3 py-2">
            <p className="text-[9px] font-black text-gray-400">ghi lại</p>
            <p className="mt-1 text-sm font-black text-gray-700">{records.length} mục</p>
          </div>
        </div>
      </button>
    </section>
  );
}
