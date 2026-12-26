import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SheetMail | Bulk Email Sender using Google Sheets',
  description: 'Connect your Google Sheet, compose personalized templates with variable replacements, and send bulk personalized emails via Gmail API.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
          {children}
        </div>
      </body>
    </html>
  );
}
