'use client';

import React, { useState } from 'react';
import { AlertCircle, Lock, Mail } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { AdminLogo } from '../../components/AdminLogo';
import { createClient } from '../../utils/supabase/client';

const STAFF_ROLES = ['SUPER_ADMIN', 'ADMIN', 'THERAPIST', 'TRAINER', 'STAFF'];

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createClient();
    const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password });

    if (signInError || !data.user) {
      setError(signInError?.message ?? 'Unable to sign in.');
      setLoading(false);
      return;
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', data.user.id)
      .single();

    if (profileError || !profile || !STAFF_ROLES.includes(profile.role)) {
      await supabase.auth.signOut();
      setError('This account does not have staff access to the Super Admin dashboard.');
      setLoading(false);
      return;
    }

    router.push('/');
    router.refresh();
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
                required
                autoComplete="email"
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
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ width: '100%', padding: '12px 14px 12px 40px', borderRadius: 10, border: '1px solid #DDD', fontSize: 14 }}
              />
              <Lock size={16} style={{ position: 'absolute', left: 14, top: 14, color: '#888' }} />
            </div>
          </div>

          {error && (
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '10px 12px', borderRadius: 10, backgroundColor: '#FDF4F0', color: '#D97757', fontSize: 12, fontWeight: 600 }}>
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: 8,
              padding: '14px',
              borderRadius: 10,
              backgroundColor: '#556B2F',
              color: '#FFF',
              fontWeight: 800,
              fontSize: 14,
              border: 'none',
              cursor: loading ? 'default' : 'pointer',
              opacity: loading ? 0.7 : 1,
            }}>
            {loading ? 'Signing in…' : 'Authenticate & Access Shala OS'}
          </button>
        </form>
      </div>
    </div>
  );
}
