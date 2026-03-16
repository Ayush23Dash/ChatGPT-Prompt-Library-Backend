import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER!,
    pass: process.env.GMAIL_APP_PASSWORD!,
  },
})

export async function sendLicenseEmail(email: string, licenseKey: string): Promise<void> {
  await transporter.sendMail({
    from: `ChatGPT Prompt Library <${process.env.GMAIL_USER}>`,
    to: email,
    subject: 'Your ChatGPT Prompt Library — Basic License Key',
    html: `
      <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:480px;margin:0 auto;padding:32px 24px;">
        <div style="background:#16a34a;border-radius:12px;padding:24px;text-align:center;margin-bottom:24px;">
          <h1 style="color:white;margin:0;font-size:20px;">You're on Basic!</h1>
          <p style="color:rgba(255,255,255,0.85);margin:8px 0 0;font-size:14px;">ChatGPT Prompt Library</p>
        </div>

        <p style="color:#374151;font-size:14px;margin-bottom:8px;">Here is your license key:</p>

        <div style="background:#f3f4f6;border:2px solid #16a34a;border-radius:8px;padding:16px;text-align:center;margin-bottom:20px;">
          <code style="font-size:15px;font-weight:bold;color:#111827;letter-spacing:1px;">${licenseKey}</code>
        </div>

        <p style="color:#374151;font-size:14px;font-weight:600;margin-bottom:8px;">How to activate:</p>
        <ol style="color:#6b7280;font-size:13px;line-height:2.2;padding-left:20px;margin:0 0 20px;">
          <li>Open <a href="https://chatgpt.com" style="color:#16a34a;">chatgpt.com</a> in Chrome</li>
          <li>Click the green <strong>Prompts</strong> tab on the right edge</li>
          <li>Click <strong>Upgrade →</strong> in the sidebar</li>
          <li>Paste your key above and click <strong>Activate License</strong></li>
        </ol>

        <div style="background:#f9fafb;border-radius:8px;padding:12px 16px;margin-bottom:20px;">
          <p style="color:#374151;font-size:13px;margin:0;"><strong>Basic includes:</strong> 100 prompts · Export/Import · Edit prompts · Prompt count badges · Full preview</p>
        </div>

        <p style="color:#9ca3af;font-size:12px;border-top:1px solid #f3f4f6;padding-top:16px;margin:0;">
          This key works on up to 5 devices. Keep it safe. Reply to this email if you need any help.
        </p>
      </div>
    `,
  })
}
