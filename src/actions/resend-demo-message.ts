'use server'

import { Resend } from 'resend';
import { WELCOME_EMAIL_TEMPLATE, CONTACT_REPLY_TEMPLATE, renderTemplate } from '@/lib/email-templates/templates';

const resend = new Resend(process.env.RESEND_API_KEY);

const APP_CONFIG = {
  name: "NEXTJS TEMPLATE PWA",
  tagline: "The Template for your apps",
  description: "Your new workspace is ready. Discover powerful tools designed to make your experience simple and productive.",
  url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
};

export async function sendWelcomMessageAction(to: string, userName: string = 'User') {
  try {
    const html = renderTemplate(WELCOME_EMAIL_TEMPLATE, {
      appName: APP_CONFIG.name,
      tagline: APP_CONFIG.tagline,
      userName: userName,
      description: APP_CONFIG.description,
      appUrl: APP_CONFIG.url,
      year: new Date().getFullYear()
    });

    const { data, error } = await resend.emails.send({
      from: 'NEXTJS TEMPLATE PWA <noreply@cleanerscompare.com>', // replace with your domain
      to,
      subject: `Welcome to ${APP_CONFIG.name} – The Template for your apps`,
      html,
    });

    if (error) {
      console.error('Resend Error:', error);
      return { success: false, error: error.message };
    }

    return { success: true, id: data?.id };
  } catch (error) {
    console.error('Error sending welcome email:', error);
    return { success: false, error: 'Internal Server Error' };
  }
}

export async function sendContactReplyAction(to: string, name: string, response: string) {
  try {
    const html = renderTemplate(CONTACT_REPLY_TEMPLATE, {
      userName: name || 'there',
      appName: APP_CONFIG.name,
      response: response,
      appUrl: APP_CONFIG.url
    });

    const { data, error } = await resend.emails.send({
      from: 'NEXTJS TEMPLATE PWA <noreply@cleanerscompare.com>',
      to,
      subject: `Re: Your Message to ${APP_CONFIG.name}`,
      html,
    });

    if (error) {
      console.error('Resend Error:', error);
      return { success: false, error: error.message };
    }

    return { success: true, id: data?.id };
  } catch (error) {
    console.error('Error sending contact reply email:', error);
    return { success: false, error: 'Internal Server Error' };
  }
}
