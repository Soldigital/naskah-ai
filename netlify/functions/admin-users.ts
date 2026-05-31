import { admin, getUser, isAdmin, grantPro, revokePro, json } from './_admin';

const UUID = /^[0-9a-fA-F-]{36}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Admin-only user management.
 *   GET  → list users with Pro status.
 *   POST { action:'grant'|'revoke', userId } → toggle Pro.
 *   POST { action:'create', email, password } → provision a paid account (+Pro).
 */
export const handler = async (event: any) => {
  let user;
  try {
    user = await getUser(event.headers);
  } catch (e) {
    return json(401, { error: (e as Error).message });
  }
  if (!isAdmin(user.email)) return json(403, { error: 'Khusus admin.' });

  try {
    if (event.httpMethod === 'GET') {
      const { data: subs } = await admin().from('subscriptions').select('user_id,plan,status');
      const proSet = new Set((subs || []).filter((s: any) => s.plan === 'pro' && s.status === 'active').map((s: any) => s.user_id));
      const { data, error } = await admin().auth.admin.listUsers({ perPage: 1000 } as any);
      if (error) throw error;
      const users = (data?.users || []).map((u: any) => ({
        id: u.id,
        email: u.email,
        createdAt: u.created_at,
        lastSignIn: u.last_sign_in_at,
        isPro: proSet.has(u.id) || isAdmin(u.email),
      }));
      return json(200, { users });
    }

    if (event.httpMethod === 'POST') {
      const body = JSON.parse(event.body || '{}');
      const action = String(body.action || '');

      if (action === 'grant' || action === 'revoke') {
        const userId = String(body.userId || '');
        if (!UUID.test(userId)) return json(400, { error: 'userId tidak valid.' });
        if (action === 'grant') await grantPro(userId, 'admin');
        else await revokePro(userId);
        return json(200, { ok: true });
      }

      if (action === 'create') {
        const email = String(body.email || '').trim().toLowerCase();
        const password = String(body.password || '');
        if (!EMAIL.test(email)) return json(400, { error: 'Email tidak valid.' });
        if (password.length < 8) return json(400, { error: 'Password minimal 8 karakter.' });
        const { data, error } = await admin().auth.admin.createUser({ email, password, email_confirm: true });
        if (error) return json(400, { error: error.message });
        const newId = data.user?.id;
        if (newId) await grantPro(newId, 'admin');
        return json(200, { ok: true, id: newId });
      }

      return json(400, { error: 'Aksi tidak dikenal.' });
    }

    return json(405, { error: 'Method not allowed' });
  } catch (e) {
    return json(500, { error: (e as Error).message });
  }
};
