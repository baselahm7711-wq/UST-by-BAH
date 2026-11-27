import React from 'react';

export const metadata = {
  title: 'UST by BAH | نظام إدارة الجامعة - فرع مأرب',
  description: 'University Management System - UST Marib Branch',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className="bg-slate-50 text-slate-900 antialiased">{children}</body>
    </html>
  );
}
