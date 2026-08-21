'use client';

import React, { useState } from 'react';
import { Lock, Mail, Shield } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { AdminLogo } from '../../components/AdminLogo';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('admin@astrayoga.in');
  const [password, setPassword] = useState('••••••••••••');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    router.push('/');
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#1C2421', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ backgroundColor: '#FFFFFF', borderRadius: 24, padding: 40, width: '100%', maxWidth: 440, boxShadow: '0 20px 40px rgba(0,0,0,0.3)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', marginBottom: 32 }}>
          <AdminLogo size="lg" variant="light" />
        </div>

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={{ fontSize: 12, fontWeight: 800, color: '#444', marginBottom: 6, display: 'block' }}>STAFF EMAIL</label>
            <div style={{ position: 'relative' }}>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ width: '100%', padding: '12px 14px 12px 40px', borderRadius: 10, border: '1px solid #DDD', fontSize: 14 }}
              />
              <Mail size={16} style={{ position: 'absolute', left: 14, top: 14, color: '#888' }} />
            </div>
          </div>

          <div>
            <label style={{ fontSize: 12, fontWeight: 800, color: '#444', marginBottom: 6, display: 'block' }}>PASSWORD</label>
            <div style={{ position: 'relative' }}>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ width: '100%', padding: '12px 14px 12px 40px', borderRadius: 10, border: '1px solid #DDD', fontSize: 14 }}
              />
              <Lock size={16} style={{ position: 'absolute', left: 14, top: 14, color: '#888' }} />
            </div>
          </div>

          <button
            type="submit"
            style={{ marginTop: 8, padding: '14px', borderRadius: 10, backgroundColor: '#556B2F', color: '#FFF', fontWeight: 800, fontSize: 14, border: 'none', cursor: 'pointer' }}>
            Authenticate & Access Shala OS
          </button>
        </form>
      </div>
    </div>
  );
}
