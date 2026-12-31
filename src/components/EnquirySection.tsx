import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, RefreshCw, Send } from 'lucide-react';
import { fetchEnquiryChallenge, submitEnquiry } from '../api.ts';
import type { EnquiryType } from '../types.ts';

interface EnquirySectionProps {
  onOpenPrivacy: () => void;
}

const ENQUIRY_TYPES: EnquiryType[] = [
  'Collaboration',
  'Brand Promotion',
  'Sponsorship',
  'Poetry / Writing Request',
  'Business Enquiry',
  'General Enquiry',
  'Other',
];

export function EnquirySection({ onOpenPrivacy }: EnquirySectionProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [enquiryType, setEnquiryType] = useState<EnquiryType | ''>('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [website, setWebsite] = useState(''); // Honeypot field

  const [challengeQuestion, setChallengeQuestion] = useState('');
  const [challengeToken, setChallengeToken] = useState('');
  const [challengeAnswer, setChallengeAnswer] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const loadChallenge = useCallback(async () => {
    try {
      const data = await fetchEnquiryChallenge();
      setChallengeQuestion(data.question);
      setChallengeToken(data.token);
      setChallengeAnswer('');
    } catch {
      setChallengeQuestion('');
      setChallengeToken('');
    }
  }, []);

  useEffect(() => {
    loadChallenge();
  }, [loadChallenge]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!enquiryType) {
      setError('Please select an enquiry type.');
      return;
    }
    if (subject.trim().length < 3) {
      setError('Please enter a subject for your message.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please write a message of at least 10 characters.');
      return;
    }
    if (!consentAccepted) {
      setError('Please confirm the Privacy Policy consent before submitting.');
      return;
    }
    if (!challengeAnswer.trim()) {
      setError('Please answer the quick verification question.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitEnquiry({
        fullName: fullName.trim(),
        email: email.trim(),
        mobile: mobile.trim(),
        enquiryType,
        subject: subject.trim(),
        message: message.trim(),
        consentAccepted,
        challengeToken,
        challengeAnswer: challengeAnswer.trim(),
        website,
      });

      setSuccessMessage(res.message);
      setFullName('');
      setEmail('');
      setMobile('');
      setEnquiryType('');
      setSubject('');
      setMessage('');
      setConsentAccepted(false);
      await loadChallenge();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to send your enquiry right now. Please try again.',
      );
      await loadChallenge();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="relative bg-[#F8F5F0] text-[#101014] py-24 md:py-32"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Editorial Intro Column */}
          <div className="lg:col-span-5">
            <p className="text-xs tracking-[0.2em] text-[#542B3A] font-medium">
              Get In Touch
            </p>
            <h2 className="mt-3 font-editorial text-balance-heading text-[clamp(2.2rem,4vw,3.4rem)] leading-[1.08] font-medium text-[#101014]">
              Let&rsquo;s Create Something Memorable
            </h2>
            <p className="mt-5 text-base text-[#3a3135] leading-relaxed">
              For collaborations, brand promotions, sponsorships, custom poetry requests, or
              simply to share a thoughtful note, send a message using the form.
            </p>

            <div className="mt-10 pt-8 border-t border-[#101014]/12 space-y-5 text-sm text-[#3a3135]">
              <div>
                <p className="font-medium text-[#101014]">Collaborations &amp; Brands</p>
                <p className="mt-1 text-[#542B3A]/85">
                  Storytelling integrations, voiceovers, and creative partnerships.
                </p>
              </div>
              <div>
                <p className="font-medium text-[#101014]">Poetry &amp; Writing Requests</p>
                <p className="mt-1 text-[#542B3A]/85">
                  Share your theme, occasion, or story idea and we&rsquo;ll follow up directly.
                </p>
              </div>
              <div>
                <p className="font-medium text-[#101014]">Private &amp; Secure</p>
                <p className="mt-1 text-[#542B3A]/85">
                  Your details are stored privately and never shared with third parties.
                </p>
              </div>
            </div>
          </div>

          {/* Enquiry Form Column */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="bg-[#FFFFFF] border border-[#101014]/10 rounded-2xl p-6 sm:p-8 md:p-10 space-y-6"
            >
              {/* Hidden honeypot */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="website-field">Leave this field empty</label>
                <input
                  id="website-field"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              {successMessage && (
                <div
                  role="status"
                  className="p-4 rounded-xl bg-[#542B3A]/8 border border-[#542B3A]/25 text-[#3D1E2A] text-sm flex items-start gap-3"
                >
                  <CheckCircle2 className="w-5 h-5 text-[#542B3A] shrink-0 mt-0.5" />
                  <span>{successMessage}</span>
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="p-4 rounded-xl bg-red-950/6 border border-red-800/25 text-red-900 text-sm"
                >
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="enq-name"
                    className="block text-xs font-medium text-[#2a2326] mb-2"
                  >
                    Full Name <span className="text-[#542B3A]">*</span>
                  </label>
                  <input
                    id="enq-name"
                    type="text"
                    required
                    maxLength={100}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full px-4 py-3 text-sm bg-[#F8F5F0] border border-[#101014]/15 rounded-xl text-[#101014] placeholder:text-[#101014]/40 focus:border-[#542B3A] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="enq-email"
                    className="block text-xs font-medium text-[#2a2326] mb-2"
                  >
                    Email Address <span className="text-[#542B3A]">*</span>
                  </label>
                  <input
                    id="enq-email"
                    type="email"
                    required
                    maxLength={150}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 text-sm bg-[#F8F5F0] border border-[#101014]/15 rounded-xl text-[#101014] placeholder:text-[#101014]/40 focus:border-[#542B3A] focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="enq-mobile"
                    className="block text-xs font-medium text-[#2a2326] mb-2"
                  >
                    Mobile Number <span className="text-[#101014]/45">(Optional)</span>
                  </label>
                  <input
                    id="enq-mobile"
                    type="tel"
                    maxLength={24}
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-4 py-3 text-sm bg-[#F8F5F0] border border-[#101014]/15 rounded-xl text-[#101014] placeholder:text-[#101014]/40 focus:border-[#542B3A] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="enq-type"
                    className="block text-xs font-medium text-[#2a2326] mb-2"
                  >
                    Enquiry Type <span className="text-[#542B3A]">*</span>
                  </label>
                  <select
                    id="enq-type"
                    required
                    value={enquiryType}
                    onChange={(e) => setEnquiryType(e.target.value as EnquiryType)}
                    className="w-full px-4 py-3 text-sm bg-[#F8F5F0] border border-[#101014]/15 rounded-xl text-[#101014] focus:border-[#542B3A] focus:outline-none transition-colors"
                  >
                    <option value="">Select enquiry type</option>
                    {ENQUIRY_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="enq-subject"
                  className="block text-xs font-medium text-[#2a2326] mb-2"
                >
                  Subject <span className="text-[#542B3A]">*</span>
                </label>
                <input
                  id="enq-subject"
                  type="text"
                  required
                  maxLength={160}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="How can we collaborate?"
                  className="w-full px-4 py-3 text-sm bg-[#F8F5F0] border border-[#101014]/15 rounded-xl text-[#101014] placeholder:text-[#101014]/40 focus:border-[#542B3A] focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="enq-message"
                  className="block text-xs font-medium text-[#2a2326] mb-2"
                >
                  Message <span className="text-[#542B3A]">*</span>
                </label>
                <textarea
                  id="enq-message"
                  required
                  rows={5}
                  maxLength={3000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your thoughts, brief, or project details..."
                  className="w-full px-4 py-3 text-sm bg-[#F8F5F0] border border-[#101014]/15 rounded-xl text-[#101014] placeholder:text-[#101014]/40 focus:border-[#542B3A] focus:outline-none transition-colors resize-y"
                />
              </div>

              {/* Anti-spam verification */}
              <div className="p-4 rounded-xl bg-[#F4ECE1] border border-[#101014]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <label
                    htmlFor="enq-captcha"
                    className="block text-xs font-medium text-[#2a2326]"
                  >
                    Quick Verification <span className="text-[#542B3A]">*</span>
                  </label>
                  <p className="text-sm text-[#542B3A] font-medium mt-0.5 tabular-nums">
                    {challengeQuestion || 'Loading verification...'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    id="enq-captcha"
                    type="number"
                    inputMode="numeric"
                    required
                    value={challengeAnswer}
                    onChange={(e) => setChallengeAnswer(e.target.value)}
                    placeholder="Answer"
                    className="w-24 px-3 py-2 text-sm bg-white border border-[#101014]/20 rounded-lg text-[#101014] focus:border-[#542B3A] focus:outline-none tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={loadChallenge}
                    aria-label="Refresh verification question"
                    className="w-9 h-9 rounded-lg inline-flex items-center justify-center border border-[#101014]/15 text-[#542B3A] hover:bg-white transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Privacy Consent */}
              <div className="flex items-start gap-3">
                <input
                  id="enq-consent"
                  type="checkbox"
                  checked={consentAccepted}
                  onChange={(e) => setConsentAccepted(e.target.checked)}
                  className="mt-1 w-4 h-4 rounded accent-[#542B3A] cursor-pointer"
                />
                <label
                  htmlFor="enq-consent"
                  className="text-xs leading-relaxed text-[#3a3135] cursor-pointer"
                >
                  I agree to the{' '}
                  <button
                    type="button"
                    onClick={onOpenPrivacy}
                    className="text-[#542B3A] underline underline-offset-2 hover:text-[#101014] cursor-pointer"
                  >
                    Privacy Policy
                  </button>{' '}
                  and consent to Feelopedia by Aarush storing my enquiry to respond to my message.
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 text-sm font-medium text-[#F8F5F0] bg-[#101014] hover:bg-[#542B3A] disabled:opacity-60 rounded-full transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Sending Enquiry...' : 'Submit Enquiry'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
