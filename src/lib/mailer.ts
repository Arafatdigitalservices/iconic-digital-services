import { Resend } from 'resend';
import nodemailer from 'nodemailer';

export interface InquiryEmailPayload {
  id: number;
  name: string;
  email: string;
  businessName: string;
  phoneNumber: string;
  serviceRequired: string;
  projectBudget: string;
  projectDescription: string;
  submittedAt: Date;
}

export interface EmailDispatchResult {
  adminStatus: 'sent' | 'failed' | 'not_configured';
  adminError: string;
  clientConfirmationSent: boolean;
  recipient: string;
  provider: 'resend' | 'smtp' | 'none';
}

export function getAdminNotificationRecipient(): string {
  return process.env.ADMIN_NOTIFICATION_EMAIL?.trim() || 'iconicdigitalservics@gmail.com';
}

export function getEmailProviderStatus(): {
  configured: boolean;
  provider: 'resend' | 'smtp' | 'none';
  recipient: string;
} {
  const recipient = getAdminNotificationRecipient();
  if (process.env.RESEND_API_KEY?.trim()) {
    return { configured: true, provider: 'resend', recipient };
  }
  if (
    process.env.SMTP_HOST?.trim() &&
    process.env.SMTP_USER?.trim() &&
    process.env.SMTP_PASS?.trim()
  ) {
    return { configured: true, provider: 'smtp', recipient };
  }
  return { configured: false, provider: 'none', recipient };
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatSubmissionDate(date: Date): string {
  return date.toLocaleString('en-US', {
    dateStyle: 'full',
    timeStyle: 'short',
    timeZone: 'Asia/Dhaka',
  }) + ' (BST)';
}

function buildAdminEmailContent(inquiry: InquiryEmailPayload) {
  const formattedDate = formatSubmissionDate(inquiry.submittedAt);
  const business = inquiry.businessName || 'Not provided';
  const phone = inquiry.phoneNumber || 'Not provided';
  const budget = inquiry.projectBudget || 'Not specified';
  const subject = `New Client Inquiry - ${inquiry.name} - Iconic Digital Services`;

  const text = [
    `Subject: ${subject}`,
    '',
    'Client Information:',
    '',
    `Full Name: ${inquiry.name}`,
    `Email: ${inquiry.email}`,
    `Business Name: ${business}`,
    `Phone Number: ${phone}`,
    `Requested Service: ${inquiry.serviceRequired}`,
    `Project Budget: ${budget}`,
    `Message: ${inquiry.projectDescription}`,
    `Submission Date: ${formattedDate}`,
    '',
    `Inquiry Reference: #${inquiry.id}`,
    'Reply directly to this email to respond to the client.',
  ].join('\n');

  const html = `
<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background-color:#F8FAFC;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0B1220;">
    <div style="max-width:620px;margin:0 auto;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:12px;overflow:hidden;">
      <div style="background:#0B1220;padding:20px 24px;color:#FFFFFF;">
        <p style="margin:0;font-size:12px;color:#93C5FD;font-weight:600;">Iconic Digital Services</p>
        <h1 style="margin:6px 0 0;font-size:20px;line-height:1.3;">New Client Inquiry - ${escapeHtml(inquiry.name)}</h1>
      </div>
      <div style="padding:24px;">
        <p style="margin:0 0 16px;font-size:14px;color:#334155;">
          A new inquiry was submitted via the website contact form. You can reply directly to <strong>${escapeHtml(inquiry.email)}</strong>.
        </p>
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <tr>
            <td style="padding:10px 0;border-bottom:1px solid #E2E8F0;color:#64748B;width:165px;">Full Name</td>
            <td style="padding:10px 0;border-bottom:1px solid #E2E8F0;font-weight:600;color:#0B1220;">${escapeHtml(inquiry.name)}</td>
          </tr>
          <tr>
            <td style="padding:10px 0;border-bottom:1px solid #E2E8F0;color:#64748B;">Email</td>
            <td style="padding:10px 0;border-bottom:1px solid #E2E8F0;"><a href="mailto:${escapeHtml(inquiry.email)}" style="color:#2563EB;font-weight:600;text-decoration:none;">${escapeHtml(inquiry.email)}</a></td>
          </tr>
          <tr>
            <td style="padding:10px 0;border-bottom:1px solid #E2E8F0;color:#64748B;">Business Name</td>
            <td style="padding:10px 0;border-bottom:1px solid #E2E8F0;color:#0B1220;">${escapeHtml(business)}</td>
          </tr>
          <tr>
            <td style="padding:10px 0;border-bottom:1px solid #E2E8F0;color:#64748B;">Phone Number</td>
            <td style="padding:10px 0;border-bottom:1px solid #E2E8F0;color:#0B1220;">${escapeHtml(phone)}</td>
          </tr>
          <tr>
            <td style="padding:10px 0;border-bottom:1px solid #E2E8F0;color:#64748B;">Requested Service</td>
            <td style="padding:10px 0;border-bottom:1px solid #E2E8F0;font-weight:600;color:#0B1220;">${escapeHtml(inquiry.serviceRequired)}</td>
          </tr>
          <tr>
            <td style="padding:10px 0;border-bottom:1px solid #E2E8F0;color:#64748B;">Project Budget</td>
            <td style="padding:10px 0;border-bottom:1px solid #E2E8F0;color:#0B1220;">${escapeHtml(budget)}</td>
          </tr>
          <tr>
            <td style="padding:10px 0;border-bottom:1px solid #E2E8F0;color:#64748B;">Submission Date</td>
            <td style="padding:10px 0;border-bottom:1px solid #E2E8F0;color:#0B1220;">${escapeHtml(formattedDate)}</td>
          </tr>
        </table>
        <div style="margin-top:20px;padding:16px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;">
          <p style="margin:0 0 8px;font-size:12px;font-weight:600;color:#64748B;">Message</p>
          <p style="margin:0;font-size:14px;line-height:1.6;color:#0B1220;white-space:pre-line;">${escapeHtml(inquiry.projectDescription)}</p>
        </div>
      </div>
    </div>
  </body>
</html>`.trim();

  return { subject, text, html };
}

function buildClientConfirmationContent(inquiry: InquiryEmailPayload) {
  const subject = 'We Received Your Inquiry - Iconic Digital Services';
  const text = [
    `Hello ${inquiry.name},`,
    '',
    'Thank you for contacting Iconic Digital Services! Your inquiry has been successfully submitted. We will review your request and get back to you as soon as possible.',
    '',
    `Requested Service: ${inquiry.serviceRequired}`,
    `Reference ID: #${inquiry.id}`,
    '',
    'Best regards,',
    'Iconic Digital Services',
    'Sreemangal, Moulvibazar, Bangladesh',
  ].join('\n');

  const html = `
<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background-color:#F8FAFC;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0B1220;">
    <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:12px;overflow:hidden;">
      <div style="background:#0B1220;padding:20px 24px;color:#FFFFFF;">
        <p style="margin:0;font-size:12px;color:#93C5FD;font-weight:600;">Iconic Digital Services</p>
        <h1 style="margin:6px 0 0;font-size:18px;">Inquiry Confirmation</h1>
      </div>
      <div style="padding:24px;font-size:14px;line-height:1.6;color:#334155;">
        <p>Hello ${escapeHtml(inquiry.name)},</p>
        <p>
          Thank you for contacting Iconic Digital Services! Your inquiry has been successfully submitted.
          We will review your request and get back to you as soon as possible.
        </p>
        <p style="margin-top:16px;padding:12px 16px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;font-size:13px;">
          <strong>Service:</strong> ${escapeHtml(inquiry.serviceRequired)}<br/>
          <strong>Reference:</strong> #${inquiry.id}
        </p>
        <p style="margin-top:20px;color:#64748B;font-size:13px;">
          Iconic Digital Services · Sreemangal, Moulvibazar, Bangladesh
        </p>
      </div>
    </div>
  </body>
</html>`.trim();

  return { subject, text, html };
}

export async function sendInquiryEmails(
  inquiry: InquiryEmailPayload
): Promise<EmailDispatchResult> {
  const status = getEmailProviderStatus();
  const recipient = status.recipient;

  if (!status.configured) {
    return {
      adminStatus: 'not_configured',
      adminError:
        'Email provider not configured. Add RESEND_API_KEY or SMTP credentials in Secrets.',
      clientConfirmationSent: false,
      recipient,
      provider: 'none',
    };
  }

  const adminContent = buildAdminEmailContent(inquiry);
  const clientContent = buildClientConfirmationContent(inquiry);

  // 1. Resend Delivery
  if (status.provider === 'resend') {
    const resend = new Resend(process.env.RESEND_API_KEY!.trim());
    const fromAddress =
      process.env.EMAIL_FROM?.trim() || 'Iconic Digital Services <onboarding@resend.dev>';

    let adminStatus: 'sent' | 'failed' = 'failed';
    let adminError = '';
    let clientConfirmationSent = false;

    try {
      const adminResp = await resend.emails.send({
        from: fromAddress,
        to: [recipient],
        replyTo: inquiry.email,
        subject: adminContent.subject,
        text: adminContent.text,
        html: adminContent.html,
      });

      if (adminResp.error) {
        adminError = adminResp.error.message || 'Resend rejected the admin notification email.';
      } else {
        adminStatus = 'sent';
      }
    } catch (err: any) {
      adminError = err?.message || 'Failed to send admin notification via Resend.';
    }

    // Send client confirmation separately so sandbox domain restrictions on external client addresses do not mask admin status
    try {
      const clientResp = await resend.emails.send({
        from: fromAddress,
        to: [inquiry.email],
        replyTo: recipient,
        subject: clientContent.subject,
        text: clientContent.text,
        html: clientContent.html,
      });
      if (!clientResp.error) {
        clientConfirmationSent = true;
      }
    } catch {
      clientConfirmationSent = false;
    }

    return {
      adminStatus,
      adminError,
      clientConfirmationSent,
      recipient,
      provider: 'resend',
    };
  }

  // 2. Nodemailer SMTP Delivery
  const port = Number(process.env.SMTP_PORT) || 587;
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST!.trim(),
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER!.trim(),
      pass: process.env.SMTP_PASS!.trim(),
    },
  });

  const fromAddress =
    process.env.EMAIL_FROM?.trim() ||
    `Iconic Digital Services <${process.env.SMTP_USER!.trim()}>`;

  let adminStatus: 'sent' | 'failed' = 'failed';
  let adminError = '';
  let clientConfirmationSent = false;

  try {
    await transporter.sendMail({
      from: fromAddress,
      to: recipient,
      replyTo: inquiry.email,
      subject: adminContent.subject,
      text: adminContent.text,
      html: adminContent.html,
    });
    adminStatus = 'sent';
  } catch (err: any) {
    adminError = err?.message || 'Failed to send admin notification via SMTP.';
  }

  try {
    await transporter.sendMail({
      from: fromAddress,
      to: inquiry.email,
      replyTo: recipient,
      subject: clientContent.subject,
      text: clientContent.text,
      html: clientContent.html,
    });
    clientConfirmationSent = true;
  } catch {
    clientConfirmationSent = false;
  }

  return {
    adminStatus,
    adminError,
    clientConfirmationSent,
    recipient,
    provider: 'smtp',
  };
}

export async function sendTestNotificationEmail(): Promise<{
  status: 'sent' | 'failed' | 'not_configured';
  error: string;
  recipient: string;
  provider: 'resend' | 'smtp' | 'none';
}> {
  const config = getEmailProviderStatus();
  const recipient = config.recipient;

  if (!config.configured) {
    return {
      status: 'not_configured',
      error:
        'No email provider is configured yet. Add RESEND_API_KEY (or SMTP_HOST, SMTP_USER, SMTP_PASS) in Secrets.',
      recipient,
      provider: 'none',
    };
  }

  const subject = 'Test Notification - Iconic Digital Services Contact System';
  const text = [
    'This is a configuration verification email from Iconic Digital Services.',
    `Admin Notification Recipient: ${recipient}`,
    `Active Email Provider: ${config.provider.toUpperCase()}`,
    `Sent At: ${formatSubmissionDate(new Date())}`,
  ].join('\n');

  const html = `
<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background-color:#F8FAFC;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0B1220;">
    <div style="max-width:540px;margin:0 auto;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:12px;padding:24px;">
      <h2 style="margin:0 0 12px;font-size:18px;color:#0B1220;">Test Email Verification</h2>
      <p style="margin:0 0 8px;font-size:14px;color:#334155;">
        Your Iconic Digital Services contact notification pipeline is configured and delivering via <strong>${escapeHtml(config.provider.toUpperCase())}</strong>.
      </p>
      <p style="margin:0;font-size:13px;color:#64748B;">
        Recipient: ${escapeHtml(recipient)} · ${escapeHtml(formatSubmissionDate(new Date()))}
      </p>
    </div>
  </body>
</html>`.trim();

  if (config.provider === 'resend') {
    const resend = new Resend(process.env.RESEND_API_KEY!.trim());
    const fromAddress =
      process.env.EMAIL_FROM?.trim() || 'Iconic Digital Services <onboarding@resend.dev>';
    try {
      const resp = await resend.emails.send({
        from: fromAddress,
        to: [recipient],
        subject,
        text,
        html,
      });
      if (resp.error) {
        return {
          status: 'failed',
          error: resp.error.message || 'Resend rejected the test email.',
          recipient,
          provider: 'resend',
        };
      }
      return { status: 'sent', error: '', recipient, provider: 'resend' };
    } catch (err: any) {
      return {
        status: 'failed',
        error: err?.message || 'Failed to send test email via Resend.',
        recipient,
        provider: 'resend',
      };
    }
  }

  const port = Number(process.env.SMTP_PORT) || 587;
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST!.trim(),
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER!.trim(),
      pass: process.env.SMTP_PASS!.trim(),
    },
  });
  const fromAddress =
    process.env.EMAIL_FROM?.trim() ||
    `Iconic Digital Services <${process.env.SMTP_USER!.trim()}>`;

  try {
    await transporter.sendMail({
      from: fromAddress,
      to: recipient,
      subject,
      text,
      html,
    });
    return { status: 'sent', error: '', recipient, provider: 'smtp' };
  } catch (err: any) {
    return {
      status: 'failed',
      error: err?.message || 'Failed to send test email via SMTP.',
      recipient,
      provider: 'smtp',
    };
  }
}
