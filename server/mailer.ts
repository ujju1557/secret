import type { EnquiryRecord } from './types.ts';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function sendEnquiryNotification(
  enquiry: EnquiryRecord,
  configuredRecipientEmail: string,
): Promise<'sent' | 'not_configured' | 'failed'> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const recipient = (process.env.ADMIN_NOTIFICATION_EMAIL?.trim() || configuredRecipientEmail || '').trim();
  const fromAddress = process.env.SMTP_FROM?.trim() || 'Feelopedia by Aarush <onboarding@resend.dev>';

  if (!apiKey || !recipient || !recipient.includes('@')) {
    return 'not_configured';
  }

  const html = `
    <div style="font-family: Georgia, serif; background:#101014; color:#F8F5F0; padding:32px; border-radius:12px;">
      <p style="color:#C5A46D; font-size:12px; letter-spacing:2px; margin:0 0 8px;">FEELOPEDIA BY AARUSH</p>
      <h2 style="margin:0 0 20px; font-weight:500;">New Website Enquiry</h2>
      <p><strong>Name:</strong> ${escapeHtml(enquiry.fullName)}</p>
      <p><strong>Email:</strong> ${escapeHtml(enquiry.email)}</p>
      ${enquiry.mobile ? `<p><strong>Mobile:</strong> ${escapeHtml(enquiry.mobile)}</p>` : ''}
      <p><strong>Type:</strong> ${escapeHtml(enquiry.enquiryType)}</p>
      <p><strong>Subject:</strong> ${escapeHtml(enquiry.subject)}</p>
      <div style="margin-top:20px; padding:16px; background:#18181f; border-radius:8px; white-space:pre-wrap;">${escapeHtml(enquiry.message)}</div>
    </div>
  `;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [recipient],
        reply_to: enquiry.email,
        subject: `[Feelopedia Enquiry] ${enquiry.enquiryType}: ${enquiry.subject}`,
        html,
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      return 'failed';
    }
    return 'sent';
  } catch {
    return 'failed';
  }
}
