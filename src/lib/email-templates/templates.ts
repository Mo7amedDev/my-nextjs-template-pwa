export function renderTemplate(template: string, data: Record<string, string | number>) {
  let rendered = template;
  for (const [key, value] of Object.entries(data)) {
    const regex = new RegExp(`{{${key}}}`, 'g');
    rendered = rendered.replace(regex, String(value));
  }
  return rendered;
}

export const WELCOME_EMAIL_TEMPLATE = `
<div style="margin:0;padding:40px 15px;background-color:#f4f6f9;font-family:Arial,Helvetica,sans-serif;color:#333333;">
  <div style="max-width:600px;margin:0 auto;background-color:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e8ecf1;">

    <!-- Header -->
    <div style="background-color:#2563eb;padding:35px 30px;text-align:center;">
      <h1 style="margin:0;color:#ffffff;font-size:28px;font-weight:bold;">
        {{appName}}
      </h1>
      <p style="margin:10px 0 0;color:#dbeafe;font-size:14px;">
        {{tagline}}
      </p>
    </div>

    <!-- Welcome -->
    <div style="padding:35px 30px 20px;">
      <h2 style="margin:0 0 18px;color:#1e293b;font-size:25px;">
        Welcome aboard! 👋
      </h2>

      <p style="font-size:16px;line-height:1.7;margin:0 0 15px;">
        Hi {{userName}},
      </p>

      <p style="font-size:16px;line-height:1.7;margin:0 0 15px;">
        We're excited to welcome you to <strong>{{appName}}</strong>!
        Your account has been successfully created, and you're ready to get started.
      </p>

      <p style="font-size:15px;line-height:1.7;color:#64748b;margin:0;">
        {{description}}
      </p>
    </div>

    <!-- Features -->
    <div style="padding:10px 30px 25px;">
      <h3 style="color:#1e293b;font-size:18px;margin-bottom:18px;">
        Here's what you can do:
      </h3>

      <div style="padding:15px;background-color:#f8fafc;border-radius:8px;margin-bottom:10px;">
        <strong style="color:#2563eb;">✨ Explore Features</strong>
        <p style="margin:5px 0 0;font-size:14px;color:#64748b;line-height:1.6;">
          Discover all the tools and features available to help you achieve more.
        </p>
      </div>

      <div style="padding:15px;background-color:#f8fafc;border-radius:8px;margin-bottom:10px;">
        <strong style="color:#2563eb;">🚀 Get Started</strong>
        <p style="margin:5px 0 0;font-size:14px;color:#64748b;line-height:1.6;">
          Start exploring the platform and make the most of your experience.
        </p>
      </div>

      <div style="padding:15px;background-color:#f8fafc;border-radius:8px;">
        <strong style="color:#2563eb;">💬 We're Here to Help</strong>
        <p style="margin:5px 0 0;font-size:14px;color:#64748b;line-height:1.6;">
          Have questions? Our team is always happy to help you.
        </p>
      </div>
    </div>

    <!-- CTA -->
    <div style="padding:10px 30px 35px;text-align:center;">
      <p style="font-size:15px;color:#64748b;line-height:1.6;margin-bottom:22px;">
        Ready to get started? Your next step begins here.
      </p>

      <a href="{{appUrl}}"
         target="_blank"
         style="display:inline-block;background-color:#2563eb;color:#ffffff;text-decoration:none;padding:14px 35px;border-radius:7px;font-size:15px;font-weight:bold;">
        Get Started →
      </a>
    </div>

    <!-- Footer -->
    <div style="background-color:#f8fafc;padding:25px 30px;text-align:center;border-top:1px solid #e2e8f0;">
      <p style="font-size:14px;color:#1e293b;font-weight:bold;margin:0 0 8px;">
        The {{appName}} Team
      </p>

      <p style="font-size:12px;color:#94a3b8;line-height:1.6;margin:0 0 12px;">
        {{tagline}}
      </p>

      <p style="font-size:12px;margin:0;">
        <a href="{{appUrl}}" style="color:#2563eb;text-decoration:none;">
          Visit our website
        </a>
      </p>

      <p style="font-size:11px;color:#94a3b8;margin:18px 0 0;">
        © {{year}} {{appName}}. All rights reserved.
      </p>
    </div>

  </div>
</div>
`;

export const CONTACT_REPLY_TEMPLATE = `
<div style="font-family: Arial, sans-serif; font-size: 16px; line-height: 1.6; color: #333;">
  <h2 style="color: #004080;">Hi {{userName}},</h2>
  <p>Thank you for reaching out to <strong>{{appName}}</strong>.</p>
  <p>We’ve reviewed your message and here’s our response:</p>

  <blockquote style="margin: 1em 0; padding: 1em; background-color: #f9f9f9; border-left: 4px solid #004080;">
    {{response}}
  </blockquote>

  <p>If you have any further questions or need additional details, feel free to reply to this email anytime.</p>
  <p>
    You can also explore our marketplace at 
    <a href="{{appUrl}}" target="_blank" style="color: #0066cc;">{{appName}}</a>
    to browse commercial machines, services, and more.
  </p>
  <p>Warm regards,<br/>The {{appName}} Team</p>
</div>
`;
