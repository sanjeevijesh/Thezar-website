'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export interface FAQItem {
  id: string;
  category?: string;
  question: string;
  answer: string;
}

interface FAQAccordionProps {
  items: FAQItem[];
}

export function FAQAccordion({ items }: FAQAccordionProps) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id || null);

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div
            key={item.id}
            className="bg-white border border-[#E2E8F0] rounded-[12px] overflow-hidden transition-all duration-150 hover:border-[#CBD5E1] shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
          >
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : item.id)}
              aria-expanded={isOpen}
              className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left font-medium text-[#171717] hover:bg-[#FAFAFA] transition-colors min-h-[52px] cursor-pointer"
            >
              <span className="font-heading text-base font-semibold">{item.question}</span>
              <ChevronDown
                className={`w-5 h-5 text-[#64748B] shrink-0 transition-transform duration-200 ${
                  isOpen ? 'rotate-180 text-[#805A12]' : ''
                }`}
              />
            </button>
            {isOpen && (
              <div className="px-5 pb-5 pt-2 text-sm sm:text-base text-[#64748B] leading-relaxed border-t border-[#F1F5F9]">
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
