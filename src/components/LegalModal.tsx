import { useEffect } from 'react';
import { X } from 'lucide-react';

interface LegalModalProps {
  type: 'privacy' | 'terms' | null;
  onClose: () => void;
}

export function LegalModal({ type, onClose }: LegalModalProps) {
  useEffect(() => {
    if (!type) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [type, onClose]);

  if (!type) return null;

  const isPrivacy = type === 'privacy';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 bg-[#101014]/90 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="animate-modal-in w-full max-w-2xl max-h-[85vh] bg-[#F8F5F0] text-[#101014] rounded-2xl overflow-hidden flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#101014]/10">
          <h3 id="legal-modal-title" className="font-editorial text-2xl font-medium">
            {isPrivacy ? 'Privacy Policy' : 'Terms & Conditions'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="w-10 h-10 rounded-full inline-flex items-center justify-center text-[#101014]/70 hover:bg-[#101014]/8 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 text-sm leading-relaxed text-[#3a3135]">
          {isPrivacy ? (
            <>
              <p>
                <strong>Effective Date:</strong> 2026
              </p>
              <p>
                Feelopedia by Aarush respects your privacy. Information submitted through the
                enquiry form (such as your name, email address, optional mobile number, subject,
                and message) is used solely to review and respond to your collaboration, writing,
                sponsorship, or general enquiry.
              </p>
              <p>
                We never sell, rent, or distribute your personal contact information to third
                parties. Enquiries are stored securely and accessible only to the website
                administrator.
              </p>
              <p>
                Embedded YouTube videos use YouTube&rsquo;s privacy-enhanced mode
                (<code>youtube-nocookie.com</code>), which limits cookies until you actively play
                a video. External links such as YouTube and Instagram are governed by their
                respective privacy policies.
              </p>
              <p>
                If you would like a previously submitted enquiry removed, please reach out again
                through the contact form requesting deletion.
              </p>
            </>
          ) : (
            <>
              <p>
                <strong>Welcome to Feelopedia by Aarush.</strong> By browsing this website, you
                agree to the following terms.
              </p>
              <p>
                <strong>Original Content:</strong> All original Hindi poetry, storytelling text,
                voiceovers, and branding displayed on Feelopedia by Aarush are the creative work
                of Aarush unless otherwise credited. You may share short excerpts with clear
                credit and a link back to the original channel, but reproducing complete works for
                commercial use without permission is prohibited.
              </p>
              <p>
                <strong>Third-Party Media:</strong> Video thumbnails, channel statistics, and
                embedded videos are retrieved from YouTube and remain subject to YouTube&rsquo;s
                Terms of Service.
              </p>
              <p>
                <strong>Enquiries &amp; Conduct:</strong> Submitting an enquiry does not guarantee
                a collaboration or response. Automated spam, abusive submissions, or unauthorized
                access attempts against administrative endpoints are strictly prohibited.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
