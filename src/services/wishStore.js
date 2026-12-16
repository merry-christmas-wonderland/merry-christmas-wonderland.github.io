import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from './wishConfig.js';
import { getLanguage } from '../i18n/index.js';

export async function saveSharedWish(nickname, wish, sharePublicly = false) {
  nickname = nickname.trim();
  wish = wish.trim();
  if (!wish || wish.length > 80) throw new Error('Please write a wish (up to 80 characters).');
  if (nickname.length > 24) throw new Error('Please keep your nickname within 24 characters.');
  if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY.startsWith('sb_publishable_')) {
    throw new Error('The wish mailbox is not connected yet. Please try again later.');
  }
  try {
    const response = await fetch(`${SUPABASE_URL.replace(/\/$/, '')}/rest/v1/christmas_wishes`, {
      method: 'POST',
      headers: { apikey: SUPABASE_PUBLISHABLE_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ nickname: nickname || null, wish, language: getLanguage(), share_publicly: sharePublicly === true }),
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
  } catch (error) {
    console.warn('[wonderland] wish request failed:', error.message);
    throw new Error('Your wish could not be saved. Please try again.');
  }
}

// The database's RLS policy, not the client, limits results to approved public wishes.
export async function loadPublicWishes({ offset = 0, limit = 21, signal } = {}) {
  if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY.startsWith('sb_publishable_')) {
    throw new Error('The wish mailbox is not connected yet. Please try again later.');
  }
  const url = new URL(`${SUPABASE_URL.replace(/\/$/, '')}/rest/v1/christmas_wishes`);
  url.search = new URLSearchParams({ select: 'id,nickname,wish,created_at', order: 'created_at.desc,id.desc', limit: String(limit), offset: String(offset) });
  const response = await fetch(url, {
    headers: { apikey: SUPABASE_PUBLISHABLE_KEY },
    signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(12000)]) : AbortSignal.timeout(12000),
    cache: 'no-store',
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const data = await response.json();
  if (!Array.isArray(data)) throw new Error('Invalid wish response');
  return data;
}
