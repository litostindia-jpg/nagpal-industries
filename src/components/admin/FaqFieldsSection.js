"use client";

export function pickFaqs(record) {
  if (Array.isArray(record?.faqs) && record.faqs.length > 0) {
    return record.faqs.map((item) => ({
      question: item?.question || "",
      answer: item?.answer || "",
    }));
  }
  return [];
}

export function appendFaqsFormData(formData, faqs) {
  const cleaned = (Array.isArray(faqs) ? faqs : []).filter(
    (item) => (item?.question || "").trim() !== "" || (item?.answer || "").trim() !== ""
  );
  formData.append("faqs", JSON.stringify(cleaned));
}

export default function FaqFieldsSection({
  faqs = [],
  onChange,
  title = "Frequently Asked Questions (FAQs)",
}) {
  const items = Array.isArray(faqs) ? faqs : [];

  const addFaq = () => {
    onChange([...items, { question: "", answer: "" }]);
  };

  const removeFaq = (idx) => {
    onChange(items.filter((_, i) => i !== idx));
  };

  const updateFaq = (idx, field, value) => {
    const updated = items.map((item, i) =>
      i === idx ? { ...item, [field]: value } : item
    );
    onChange(updated);
  };

  return (
    <div className="pt-6 border-t border-[#eaddc7]/50 space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-bold text-[#1c1917] uppercase tracking-wider">{title}</h4>
          <p className="text-[10px] text-[#57534e] mt-0.5">
            Automatically displays as an interactive FAQ accordion with FAQPage JSON-LD schema.
          </p>
        </div>
        <button
          type="button"
          onClick={addFaq}
          className="text-[10px] bg-[#faf8f5] border border-[#eaddc7] text-[#b8965a] hover:bg-[#b8965a] hover:text-white px-3 py-1.5 rounded-lg font-bold transition-all uppercase tracking-wider shrink-0"
        >
          + Add FAQ
        </button>
      </div>

      {items.length > 0 ? (
        <div className="space-y-4">
          {items.map((item, idx) => (
            <div
              key={idx}
              className="p-4 border border-[#eaddc7]/60 bg-[#faf8f5]/50 rounded-2xl relative space-y-3"
            >
              <button
                type="button"
                onClick={() => removeFaq(idx)}
                className="absolute -top-2.5 -right-2.5 h-6 w-6 rounded-full bg-red-100 hover:bg-red-500 text-red-600 hover:text-white flex items-center justify-center font-bold text-xs shadow transition-colors"
                title="Remove FAQ"
              >
                &times;
              </button>

              <div>
                <label className="block text-[10px] text-[#57534e] font-bold uppercase tracking-wide mb-1">
                  Question #{idx + 1}
                </label>
                <input
                  type="text"
                  value={item.question}
                  onChange={(e) => updateFaq(idx, "question", e.target.value)}
                  placeholder="e.g. What is the production capacity of this machine?"
                  className="w-full text-xs text-[#1c1917] bg-white border border-[#eaddc7] rounded-xl px-4 py-2.5 focus:outline-none focus:border-[#b8965a] transition-all"
                />
              </div>

              <div>
                <label className="block text-[10px] text-[#57534e] font-bold uppercase tracking-wide mb-1">
                  Answer #{idx + 1}
                </label>
                <textarea
                  rows={2}
                  value={item.answer}
                  onChange={(e) => updateFaq(idx, "answer", e.target.value)}
                  placeholder="Write a clear, helpful answer..."
                  className="w-full text-xs text-[#1c1917] bg-white border border-[#eaddc7] rounded-xl px-4 py-2.5 focus:outline-none focus:border-[#b8965a] transition-all"
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <button
          type="button"
          onClick={addFaq}
          className="w-full border-2 border-dashed border-[#eaddc7] text-[#57534e] hover:border-[#b8965a] hover:text-[#b8965a] text-[10px] font-bold uppercase tracking-widest py-4 rounded-2xl transition-all"
        >
          + Add First FAQ Question
        </button>
      )}
    </div>
  );
}
