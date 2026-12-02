'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import type { FaqItem } from '@/lib/faqs';

interface FaqAccordionProps {
  items: FaqItem[];
  defaultOpenIndex?: number | null;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export default function FaqAccordion({
  items,
  defaultOpenIndex = 0,
}: FaqAccordionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [openIndex, setOpenIndex] = useState<number | null>(defaultOpenIndex);

  return (
    <div className="divide-y divide-[#E5E3DB] overflow-hidden rounded-xl border border-[#DFDDD4] bg-white">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        const buttonId = `faq-btn-${item.id}`;
        const panelId = `faq-panel-${item.id}`;

        return (
          <div key={item.id} className="transition-colors hover:bg-[#FCFCF9]">
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left sm:px-6 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1B4332]"
              >
                <span className="flex items-baseline gap-3 pr-2">
                  <span className="font-mono text-xs font-medium text-[#1B4332] tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="text-sm font-semibold leading-snug text-[#161B18] sm:text-base">
                    {item.question}
                  </span>
                </span>

                <motion.span
                  animate={{ rotate: isOpen ? 180 : 0 }}
                  transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                  className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border transition-colors ${
                    isOpen
                      ? 'border-[#1B4332] bg-[#1B4332] text-white'
                      : 'border-[#E5E3DB] bg-[#FAFAF7] text-[#525C55]'
                  }`}
                >
                  <ChevronDown className="h-4 w-4" />
                </motion.span>
              </button>
            </h3>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                  transition={{ duration: 0.26, ease: EASE_OUT_EXPO }}
                  className="overflow-hidden"
                >
                  <div className="px-5 pb-5 pl-12 text-sm leading-relaxed text-[#525C55] sm:px-6 sm:pb-6 sm:pl-14">
                    {item.answer}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
