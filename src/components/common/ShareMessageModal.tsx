import React, { useEffect, useState } from 'react';
import { Check, Copy, Mail, MessageCircle, Send, X } from 'lucide-react';

interface ShareMessageModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subject: string;
  defaultMessage: string;
}

const LAST_EMAIL_KEY = 'pivotfx_last_share_email';
const LAST_PHONE_KEY = 'pivotfx_last_share_phone';

function sanitizePhone(raw: string): string {
  return raw.replace(/[^\d]/g, '');
}

export const ShareMessageModal: React.FC<ShareMessageModalProps> = ({
  open,
  onClose,
  title,
  subject,
  defaultMessage,
}) => {
  const [message, setMessage] = useState<string>(defaultMessage);
  const [emailTo, setEmailTo] = useState<string>(() => {
    try {
      return localStorage.getItem(LAST_EMAIL_KEY) || '';
    } catch {
      return '';
    }
  });
  const [whatsappPhone, setWhatsappPhone] = useState<string>(() => {
    try {
      return localStorage.getItem(LAST_PHONE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    if (open) {
      setMessage(defaultMessage);
      setCopied(false);
    }
  }, [open, defaultMessage]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const trimmedEmail = emailTo.trim();
  const cleanPhone = sanitizePhone(whatsappPhone);
  const encodedBody = encodeURIComponent(message);
  const encodedSubject = encodeURIComponent(subject);
  const encodedEmail = encodeURIComponent(trimmedEmail);

  const whatsappHref = cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encodedBody}`
    : `https://wa.me/?text=${encodedBody}`;

  const gmailHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodedEmail}&su=${encodedSubject}&body=${encodedBody}`;
  const mailtoHref = `mailto:${encodedEmail}?subject=${encodedSubject}&body=${encodedBody}`;

  const persistRecipient = () => {
    try {
      if (trimmedEmail) localStorage.setItem(LAST_EMAIL_KEY, trimmedEmail);
      if (cleanPhone) localStorage.setItem(LAST_PHONE_KEY, whatsappPhone.trim());
    } catch {
      // ignore storage errors
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard fallback ignored cleanly
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-[#0C1220] border border-slate-700/80 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-800/80 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-semibold text-white truncate">{title}</h3>
            <p className="text-[11px] font-mono text-slate-400 mt-0.5">
              Edit message below, then send via WhatsApp or Gmail / Email
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white inline-flex items-center justify-center shrink-0 transition"
            aria-label="Close share dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
              <label htmlFor="share-message-body">Message Preview</label>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 text-[#D4AF37] hover:text-white transition"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#00C261]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy text'}</span>
              </button>
            </div>
            <textarea
              id="share-message-body"
              rows={6}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-xl bg-[#070A11] border border-slate-800 focus:border-[#D4AF37] px-3.5 py-2.5 text-xs font-mono text-slate-100 leading-relaxed outline-none resize-y"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label
                htmlFor="share-whatsapp-phone"
                className="text-[11px] font-mono text-slate-400 block"
              >
                WhatsApp Number (optional)
              </label>
              <input
                id="share-whatsapp-phone"
                type="tel"
                value={whatsappPhone}
                onChange={(e) => setWhatsappPhone(e.target.value)}
                placeholder="e.g. +254712345678"
                className="w-full rounded-xl bg-[#070A11] border border-slate-800 focus:border-[#00C261] px-3 py-2 text-xs font-mono text-white outline-none"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="share-email-to"
                className="text-[11px] font-mono text-slate-400 block"
              >
                Recipient Email (type any address)
              </label>
              <input
                id="share-email-to"
                type="email"
                value={emailTo}
                onChange={(e) => setEmailTo(e.target.value)}
                placeholder="name@gmail.com"
                className="w-full rounded-xl bg-[#070A11] border border-slate-800 focus:border-[#D4AF37] px-3 py-2 text-xs font-mono text-white outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={persistRecipient}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#00C261]/15 hover:bg-[#00C261] text-[#00C261] hover:text-black border border-[#00C261]/40 text-xs font-mono font-semibold inline-flex items-center justify-center gap-1.5 transition"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>WhatsApp</span>
            </a>

            <a
              href={gmailHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={persistRecipient}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#D4AF37]/15 hover:bg-[#D4AF37] text-[#F3D36B] hover:text-black border border-[#D4AF37]/40 text-xs font-mono font-semibold inline-flex items-center justify-center gap-1.5 transition"
            >
              <Mail className="w-4 h-4 shrink-0" />
              <span>Send via Gmail</span>
            </a>

            <a
              href={mailtoHref}
              onClick={persistRecipient}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-white border border-slate-700 text-xs font-mono font-semibold inline-flex items-center justify-center gap-1.5 transition"
            >
              <Send className="w-3.5 h-3.5 shrink-0" />
              <span>Email App</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
