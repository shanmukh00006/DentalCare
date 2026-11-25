import React, { useState } from 'react';
import { X, Send, MessageCircle, CheckCheck, Sparkles } from 'lucide-react';

interface WhatsAppChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenBooking: () => void;
}

export const WhatsAppChatModal: React.FC<WhatsAppChatModalProps> = ({
  isOpen,
  onClose,
  onOpenBooking
}) => {
  const [messages, setMessages] = useState<Array<{ sender: 'clinic' | 'user'; text: string; time: string }>>([
    {
      sender: 'clinic',
      text: "Namaste! Welcome to Vijay's Dental Care, Addanki. How can we assist you with your dental health today? You can check doctor timings, book an appointment, or ask about treatments.",
      time: 'Just now'
    }
  ]);
  const [inputText, setInputText] = useState<string>('');

  if (!isOpen) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMsg = inputText.trim();
    setMessages((prev) => [...prev, { sender: 'user', text: userMsg, time: 'Just now' }]);
    setInputText('');

    // Simulated reply
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'clinic',
          text: `Thank you for contacting Vijay's Dental Care. Our coordinator is at your service. For instant appointment booking, use our quick booking wizard or WhatsApp us directly at +91 95509 54235!`,
          time: 'Just now'
        }
      ]);
    }, 700);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-[#efeae2] rounded-3xl shadow-2xl border border-emerald-300 w-full max-w-md overflow-hidden flex flex-col h-[530px]">
        
        {/* WhatsApp Header */}
        <div className="bg-[#075e54] text-white p-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 flex items-center justify-center font-black text-white text-xs border border-orange-300 shadow">
              VDC
            </div>
            <div>
              <h3 className="font-bold text-sm">Vijay's Dental Care Reception</h3>
              <p className="text-[10px] text-emerald-200">Online • +91 95509 54235 (Addanki)</p>
            </div>
          </div>

          <button onClick={onClose} className="p-1 rounded-full hover:bg-white/10 text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Message Area */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[80%] p-3 rounded-2xl text-xs shadow-sm ${
                  m.sender === 'user'
                    ? 'bg-[#d9fdd3] text-slate-900 rounded-tr-none'
                    : 'bg-white text-slate-900 rounded-tl-none'
                }`}
              >
                <p>{m.text}</p>
                <div className="text-[9px] text-slate-400 text-right mt-1 flex items-center justify-end gap-1">
                  <span>{m.time}</span>
                  {m.sender === 'user' && <CheckCheck className="w-3 h-3 text-sky-500" />}
                </div>
              </div>
            </div>
          ))}

          {/* Quick Direct WhatsApp App Link */}
          <div className="p-3 bg-white/95 rounded-2xl border border-emerald-200 text-xs space-y-2 shadow-sm">
            <div className="font-bold text-slate-900 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>Connect on Official WhatsApp</span>
            </div>
            <p className="text-[11px] text-slate-600">
              Open WhatsApp directly on your phone or web to message our clinic desk:
            </p>
            <a
              href="https://wa.me/919550954235?text=Hello%20Vijay's%20Dental%20Care,%20I%20would%20like%20to%20book%20an%20appointment."
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full py-2.5 rounded-xl bg-[#25d366] hover:bg-[#20ba59] text-white font-black text-xs shadow transition text-center"
            >
              Open WhatsApp (+91 95509 54235) →
            </a>
          </div>
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSend} className="p-2.5 bg-[#f0f2f5] border-t border-slate-200 flex items-center gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type your message here..."
            className="flex-1 px-3.5 py-2 rounded-full border border-slate-300 text-xs bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
          <button
            type="submit"
            className="p-2.5 rounded-full bg-[#075e54] text-white hover:bg-[#064e46] transition"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

      </div>
    </div>
  );
};
