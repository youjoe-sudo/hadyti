import { serviceClient } from './supabase';
import { SONGS as FALLBACK_SONGS } from './brand';

export type LibrarySong = {
  id: string;
  title: string;
  artist: string;
  audio_path: string | null;
  active: boolean;
  sort: number;
};

const COLS = 'id, title, artist, audio_path, active, sort';

function fromFallback(): LibrarySong[] {
  return FALLBACK_SONGS.map((s, i) => ({ ...s, audio_path: null, active: true, sort: i + 1 }));
}

/** Active songs for the order wizard, straight from the admin-managed library. */
export async function listActiveSongs(): Promise<LibrarySong[]> {
  try {
    const db = serviceClient();
    const { data, error } = await db
      .from('songs')
      .select(COLS)
      .eq('active', true)
      .order('sort', { ascending: true })
      .order('title', { ascending: true });
    if (error) throw error;
    const rows = (data ?? []) as LibrarySong[];
    return rows.length ? rows : fromFallback();
  } catch {
    return fromFallback();
  }
}

/** Every song, active or not — the admin library screen. */
export async function listAllSongs(): Promise<LibrarySong[]> {
  try {
    const db = serviceClient();
    const { data, error } = await db
      .from('songs')
      .select(COLS)
      .order('sort', { ascending: true })
      .order('title', { ascending: true });
    if (error) throw error;
    return (data ?? []) as LibrarySong[];
  } catch {
    return fromFallback();
  }
}

/** One song by id, for old orders whose song may since have been deactivated. */
export async function getSong(id: string): Promise<LibrarySong | undefined> {
  if (!id || id === 'custom') return undefined;
  try {
    const db = serviceClient();
    const { data } = await db.from('songs').select(COLS).eq('id', id).maybeSingle();
    if (data) return data as LibrarySong;
  } catch {
    /* fall through */
  }
  return fromFallback().find((s) => s.id === id);
}
