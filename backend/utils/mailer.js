const nodemailer = require("nodemailer");

let transporter = null;

const getTransporter = () => {
  if (transporter) return transporter;

  const user = process.env.EMAIL_USER || process.env.SMTP_USER;
  const pass = process.env.EMAIL_PASS || process.env.SMTP_PASS;
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT) || 587;

  if (!user || !pass) {
    return null;
  }

  transporter = host
    ? nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
      })
    : nodemailer.createTransport({
        service: "gmail",
        auth: { user, pass },
      });

  return transporter;
};

const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const client = getTransporter();
    if (!client) {
      console.log(`[Email skipped - SMTP not configured] To: ${to} | Subject: ${subject}`);
      return { sent: false, skipped: true };
    }

    const from = process.env.EMAIL_FROM || process.env.EMAIL_USER || process.env.SMTP_USER;
    const info = await client.sendMail({ from, to, subject, html, text });
    return { sent: true, messageId: info.messageId };
  } catch (error) {
    console.error("Email delivery error:", error.message);
    return { sent: false, error: error.message };
  }
};

const sendInterviewInvitation = async ({
  candidateEmail,
  candidateName,
  interviewerEmail,
  interviewerName,
  jobTitle,
  round,
  interviewType,
  scheduledAt,
  durationMinutes,
  meetingLink,
  location,
  notes,
  isReschedule = false,
}) => {
  const formattedDate = new Date(scheduledAt).toLocaleString("en-IN", {
    dateStyle: "full",
    timeStyle: "short",
  });

  const actionLabel = isReschedule ? "Rescheduled" : "Scheduled";
  const subject = `Interview ${actionLabel}: ${jobTitle} — ${round}`;

  const detailsHtml = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:auto;padding:24px;border:1px solid #e9e5ff;border-radius:16px;background:#faf9ff;">
      <h2 style="color:#4c1d95;margin-top:0;">Wen? — Interview ${actionLabel}</h2>
      <p style="color:#374151;">Here are the updated details for your interview:</p>
      <table style="width:100%;border-collapse:collapse;margin:16px 0;background:#fff;border-radius:12px;overflow:hidden;">
        <tr><td style="padding:10px 14px;color:#6b7280;border-bottom:1px solid #f3f4f6;">Role</td><td style="padding:10px 14px;font-weight:600;color:#111827;border-bottom:1px solid #f3f4f6;">${jobTitle}</td></tr>
        <tr><td style="padding:10px 14px;color:#6b7280;border-bottom:1px solid #f3f4f6;">Round</td><td style="padding:10px 14px;color:#111827;border-bottom:1px solid #f3f4f6;">${round} (${interviewType})</td></tr>
        <tr><td style="padding:10px 14px;color:#6b7280;border-bottom:1px solid #f3f4f6;">Date &amp; Time</td><td style="padding:10px 14px;color:#111827;border-bottom:1px solid #f3f4f6;">${formattedDate}</td></tr>
        <tr><td style="padding:10px 14px;color:#6b7280;border-bottom:1px solid #f3f4f6;">Duration</td><td style="padding:10px 14px;color:#111827;border-bottom:1px solid #f3f4f6;">${durationMinutes} minutes</td></tr>
        <tr><td style="padding:10px 14px;color:#6b7280;border-bottom:1px solid #f3f4f6;">Interviewer</td><td style="padding:10px 14px;color:#111827;border-bottom:1px solid #f3f4f6;">${interviewerName || "Assigned Panel"}</td></tr>
        ${meetingLink ? `<tr><td style="padding:10px 14px;color:#6b7280;border-bottom:1px solid #f3f4f6;">Meeting Link</td><td style="padding:10px 14px;border-bottom:1px solid #f3f4f6;"><a href="${meetingLink}" style="color:#0891b2;">${meetingLink}</a></td></tr>` : ""}
        ${location ? `<tr><td style="padding:10px 14px;color:#6b7280;">Location</td><td style="padding:10px 14px;color:#111827;">${location}</td></tr>` : ""}
      </table>
      ${notes ? `<p style="color:#4b5563;font-size:14px;"><strong>Notes:</strong> ${notes}</p>` : ""}
      <p style="color:#6b7280;font-size:12px;margin-bottom:0;">Sent via Wen? AI-Powered Interview Scheduling Platform</p>
    </div>
  `;

  const results = [];
  if (candidateEmail) {
    results.push(
      await sendEmail({
        to: candidateEmail,
        subject,
        html: `<p style="font-family:Inter,Arial,sans-serif;">Hi ${candidateName || "Candidate"},</p>${detailsHtml}`,
      })
    );
  }
  if (interviewerEmail) {
    results.push(
      await sendEmail({
        to: interviewerEmail,
        subject: `[Interviewer Assignment] ${subject}`,
        html: `<p style="font-family:Inter,Arial,sans-serif;">Hi ${interviewerName || "Interviewer"},</p>${detailsHtml}`,
      })
    );
  }
  return results;
};

const sendHiringDecisionEmail = async ({
  candidateEmail,
  candidateName,
  jobTitle,
  companyName,
  decision,
}) => {
  if (!candidateEmail) return { sent: false, skipped: true };

  const isSelected = decision === "Selected";
  const orgText = companyName ? ` at ${companyName}` : "";
  const subject = isSelected
    ? `Congratulations! You've been selected for ${jobTitle}${orgText}`
    : `Application Update: ${jobTitle}${orgText}`;

  const html = isSelected
    ? `
      <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:auto;padding:24px;border:1px solid #d1fae5;border-radius:16px;background:#f0fdf4;">
        <h2 style="color:#065f46;margin-top:0;">Congratulations, ${candidateName || "Candidate"}!</h2>
        <p style="color:#1f2937;">You've been selected for <strong>${jobTitle}</strong>${orgText}.</p>
        <p style="color:#374151;">We're delighted to inform you that the recruitment team has selected you for this position. Your recruiter will contact you regarding the next steps and offer details.</p>
        <p style="color:#6b7280;font-size:12px;margin-bottom:0;">Sent via Wen? AI-Powered Interview Scheduling Platform</p>
      </div>
    `
    : `
      <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:auto;padding:24px;border:1px solid #e9e5ff;border-radius:16px;background:#faf9ff;">
        <h2 style="color:#4c1d95;margin-top:0;">Wen? — Application Update</h2>
        <p style="color:#1f2937;">Hi ${candidateName || "Candidate"},</p>
        <p style="color:#374151;">Your application status for <strong>${jobTitle}</strong>${orgText} has been updated to <strong>${decision}</strong>.</p>
        <p style="color:#6b7280;font-size:12px;margin-bottom:0;">Log in to your Wen? portal to view full details.</p>
      </div>
    `;

  return await sendEmail({ to: candidateEmail, subject, html });
};

const sendOfferEmail = async ({
  candidateEmail,
  candidateName,
  jobTitle,
  companyName,
  compensation,
  currency,
  joiningDate,
  details,
}) => {
  if (!candidateEmail) return { sent: false, skipped: true };
  const orgText = companyName ? ` at ${companyName}` : "";
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:auto;padding:24px;border:1px solid #e9e5ff;border-radius:16px;background:#faf9ff;">
      <h2 style="color:#4c1d95;margin-top:0;">Formal Offer — ${jobTitle}${orgText}</h2>
      <p style="color:#1f2937;">Hi ${candidateName || "Candidate"},</p>
      <p style="color:#374151;">You have received a formal offer on Wen?. Please log in to review and respond.</p>
      <table style="width:100%;border-collapse:collapse;margin:16px 0;background:#fff;border-radius:12px;">
        <tr><td style="padding:10px 14px;color:#6b7280;border-bottom:1px solid #f3f4f6;">Compensation</td><td style="padding:10px 14px;font-weight:600;border-bottom:1px solid #f3f4f6;">${currency || "INR"} ${compensation}</td></tr>
        ${joiningDate ? `<tr><td style="padding:10px 14px;color:#6b7280;border-bottom:1px solid #f3f4f6;">Joining Date</td><td style="padding:10px 14px;border-bottom:1px solid #f3f4f6;">${joiningDate}</td></tr>` : ""}
      </table>
      ${details ? `<p style="color:#374151;font-size:14px;">${details}</p>` : ""}
      <p style="color:#6b7280;font-size:12px;margin-bottom:0;">Sent via Wen? AI-Powered Interview Scheduling Platform</p>
    </div>
  `;
  return await sendEmail({
    to: candidateEmail,
    subject: `Formal Offer: ${jobTitle}${orgText}`,
    html,
  });
};

module.exports = {
  sendEmail,
  sendInterviewInvitation,
  sendHiringDecisionEmail,
  sendOfferEmail,
};
