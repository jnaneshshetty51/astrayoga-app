import React from 'react';
import './globals.css';

export const metadata = {
  title: 'AstraYoga Studio Operational Command Center (Super Admin)',
  description: 'Management portal for AstraYoga studio operations, therapists, memberships, classes, and wellness cases.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
