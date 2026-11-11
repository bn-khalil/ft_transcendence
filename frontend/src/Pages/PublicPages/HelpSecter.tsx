
import { useState } from "react";
import { ChevronDown, Mail } from "lucide-react";
import { FAQS } from "../../constants/faqs";

export default function HelpCenter() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="py-12 md:py-16 w-[95%] md:w-[75%] xl:w-[60%] mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900">
          Help <span className="text-global">Center</span>
        </h1>
        <p className="text-gray-500 text-sm mt-2">
          Frequently asked questions about HirePath
        </p>
      </div>

      <div className="space-y-3 cursor-pointer">
        {FAQS.map((faq, idx) => (
          <div key={idx} className="bg-white border border-gray-200 cursor-pointer">
            <button
              onClick={() => setOpen(open === idx ? null : idx)}
              className="w-full cursor-pointer p-4 text-left font-semibold text-sm md:text-base flex justify-between items-center text-slate-900"
            >
              <span>{faq.q}</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform text-gray-500 ${open === idx ? "rotate-180 text-global" : ""}`}
              />
            </button>
            {open === idx && (
              <p className="px-4 pb-4 text-sm text-gray-600 border-t border-gray-100 pt-3">
                {faq.a}
              </p>
            )}
          </div>
        ))}
      </div>

      <div className="mt-8 text-center text-sm text-gray-500">
        Still need help?{" "}
        <a href="" className="text-global font-semibold hover:underline inline-flex items-center gap-1">
          <Mail className="w-3.5 h-3.5" /> Contact Support
        </a>
      </div>
    </div>
  );
}