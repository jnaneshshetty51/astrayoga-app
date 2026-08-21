'use client';

import React from 'react';
import { ShieldAlert } from 'lucide-react';
import Link from 'next/link';

export default function AccessDeniedPage() {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#1C2421', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ backgroundColor: '#FFFFFF', borderRadius: 24, padding: 40, width: '100%', maxWidth: 440, textAlign: 'center' }}>
        <div style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(217, 83, 79, 0.1)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: '#D9534F', marginBottom: 16 }}>
          <ShieldAlert size={32} />
        </div>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: '#1C2421' }}>Access Denied (403)</h1>
        <p style={{ fontSize: 13, color: '#666', marginTop: 8, lineHeight: '1.5' }}>
          Your current staff role does not have permission to view this administrative resource. Contact your Super Admin to request additional access.
        </p>
        <Link
          href="/"
          style={{ display: 'inline-block', marginTop: 24, padding: '12px 24px', borderRadius: 10, backgroundColor: '#556B2F', color: '#FFF', fontWeight: 800, fontSize: 14, textDecoration: 'none' }}>
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
}
