import React, { useEffect } from 'react';
import { CVSheet } from './PrintableCV';
import { Language } from '../data/translations';
import { X, Printer, FileText, Download } from 'lucide-react';
import { motion } from 'motion/react';

interface CVPreviewModalProps {
  language: Language;
  isOpen: boolean;
  onClose: () => void;
  onPrint: () => void;
}

export const CVPreviewModal: React.FC<CVPreviewModalProps> = ({ language, isOpen, onClose, onPrint }) => {
  const isAr = language === 'ar';

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md no-print"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={isAr ? 'معاينة السيرة الذاتية A4' : 'A4 CV Preview'}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[95vh] flex flex-col bg-[#0b1329] border border-amber-500/30 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-xl"
      >
        {/* MODAL HEADER */}
        <div className="px-5 py-3.5 bg-[#0b1329]/95 border-b border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <FileText className="w-5 h-5 text-amber-400 shrink-0" />
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-white font-mono-code truncate">
                {isAr ? 'معاينة السيرة الذاتية — صفحة A4 واحدة' : 'A4 Executive CV Preview (Single-Page Layout)'}
              </h3>
              <p className="text-[11px] text-slate-400 truncate">
                {isAr
                  ? 'تنسيق أبيض وأسود عالي التباين، محسّن للطباعة على A4 ولأنظمة التوظيف ATS.'
                  : 'High-contrast black & white executive format optimized for A4 paper printing and ATS scanning.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={onPrint}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/50 shadow-md cursor-pointer transition-all active:scale-95 uppercase tracking-wider"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{isAr ? 'طباعة / حفظ PDF' : 'Print / Save PDF'}</span>
            </button>
            <button
              onClick={onClose}
              aria-label={isAr ? 'إغلاق' : 'Close'}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* PAPER SIMULATION CANVAS */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-950/60 flex justify-center">
          <div className="w-full max-w-[210mm] min-h-[297mm] bg-white text-black p-6 sm:p-8 shadow-2xl rounded-sm border border-gray-300 select-text">
            <div className="print-modal-view">
              <CVSheet language={language} />
            </div>
          </div>
        </div>

        {/* MODAL FOOTER */}
        <div className="px-5 py-3 bg-[#0b1329]/95 border-t border-white/10 flex items-center justify-between gap-3 text-xs text-slate-400 font-mono-code">
          <span>{isAr ? 'المقاس: ISO 216 A4 (210 × 297 مم)' : 'Format: ISO 216 A4 (210 x 297 mm)'}</span>
          <button
            onClick={onPrint}
            className="inline-flex items-center gap-1.5 text-amber-400 hover:text-amber-300 font-semibold underline cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isAr ? 'فتح نافذة الطباعة (Ctrl+P / Cmd+P)' : 'Open print dialog (Ctrl+P / Cmd+P)'}</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
