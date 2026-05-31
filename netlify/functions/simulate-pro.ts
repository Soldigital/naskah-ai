import { getUser, grantPro, isAdmin, json } from './_admin';

/** Testing-only: mark the caller Pro without paying. Requires ALLOW_PRO_SIMULATION=true AND an admin caller. */
export const handler = async (event: any) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' });
  if (process.env.ALLOW_PRO_SIMULATION !== 'true') {
    return json(403, { error: 'Simulasi dinonaktifkan.' });
  }

  let user;
  try {
    user = await getUser(event.headers);
  } catch (e) {
    return json(401, { error: (e as Error).message });
  }
  // Defense-in-depth: even if the flag leaks to prod, only admins can self-grant.
  if (!isAdmin(user.email)) return json(403, { error: 'Hanya admin yang boleh simulasi.' });

  try {
    await grantPro(user.id, 'simulation');
    return json(200, { ok: true });
  } catch (e) {
    return json(500, { error: (e as Error).message });
  }
};
