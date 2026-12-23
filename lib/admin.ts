import { redirect } from 'next/navigation';
import { authClient, serviceClient } from './supabase';

export async function getAdminUser() {
  const supabase = authClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) return null;
  if (user.email === process.env.ADMIN_EMAIL) return user;

  const db = serviceClient();
  const { data } = await db.from('admins').select('user_id').eq('user_id', user.id).maybeSingle();
  return data ? user : null;
}

export async function requireAdmin() {
  const user = await getAdminUser();
  if (!user) redirect('/admin/login');
  return user;
}
