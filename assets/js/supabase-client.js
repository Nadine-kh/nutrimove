/* ═══════════════════════════════════════════════════════════
   SUPABASE CLIENT — NutriMove
   Заполни SUPABASE_URL и SUPABASE_ANON_KEY после создания проекта
═══════════════════════════════════════════════════════════ */

const SUPABASE_URL      = 'https://pzxyqbmmizagzvtuanub.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB6eHlxYm1taXphZ3p2dHVhbnViIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc0ODMxNjAsImV4cCI6MjA5MzA1OTE2MH0.J3F0YoSnZzW5VmvTLSMy0TxXsrTudxZaSCFH4E20OtE';

const sb = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/* ══════════════════════════════════════════════════════════
   AUTH HELPERS
══════════════════════════════════════════════════════════ */
async function sbGetUser() {
  const { data: { user } } = await sb.auth.getUser();
  return user;
}

async function sbSignIn(email, password) {
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data.user;
}

async function sbSignUp(email, password) {
  const { data, error } = await sb.auth.signUp({ email, password });
  if (error) throw error;
  return data.user;
}

async function sbSignOut() {
  await sb.auth.signOut();
  ['nm-profile', 'nm-bookmarks', 'nm-fitness'].forEach(k => localStorage.removeItem(k));
  window.location.href = 'auth.html';
}

/* Redirect to auth.html if not logged in. Returns user or null. */
async function sbRequireAuth() {
  const user = await sbGetUser();
  if (!user) {
    const ret = encodeURIComponent(window.location.pathname.split('/').pop() || 'guide.html');
    window.location.href = `auth.html?return=${ret}`;
    return null;
  }
  return user;
}

/* ══════════════════════════════════════════════════════════
   PROFILE
══════════════════════════════════════════════════════════ */
async function sbSaveProfile(profileData) {
  const user = await sbGetUser();
  if (!user) return;
  const { error } = await sb.from('profiles').upsert({
    id: user.id,
    name:        profileData.name        ?? null,
    goal:        profileData.goal        ?? null,
    age:         profileData.age         ?? null,
    gender:      profileData.gender      ?? null,
    height:      profileData.height      ?? null,
    weight:      profileData.weight      ?? null,
    activity:    profileData.activity    ?? null,
    diet:        profileData.diet        ?? null,
    conditions:  profileData.conditions  ?? [],
    restrictions:profileData.restrictions?? [],
    updated_at:  new Date().toISOString(),
  });
  if (error) console.error('[sb] profile save:', error.message);
}

async function sbLoadProfile() {
  const user = await sbGetUser();
  if (!user) return null;
  const { data, error } = await sb.from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();
  if (error || !data) return null;
  const { id, created_at, updated_at, ...profile } = data;
  localStorage.setItem('nm-profile', JSON.stringify(profile));
  return profile;
}

/* ══════════════════════════════════════════════════════════
   BOOKMARKS
══════════════════════════════════════════════════════════ */
async function sbSaveBookmark(pageId, isBookmarked) {
  const user = await sbGetUser();
  if (!user) return;
  if (isBookmarked) {
    await sb.from('bookmarks').upsert({ user_id: user.id, page_id: pageId },
      { onConflict: 'user_id,page_id' });
  } else {
    await sb.from('bookmarks')
      .delete()
      .eq('user_id', user.id)
      .eq('page_id', pageId);
  }
}

async function sbLoadBookmarks() {
  const user = await sbGetUser();
  if (!user) return;
  const { data, error } = await sb.from('bookmarks')
    .select('page_id')
    .eq('user_id', user.id);
  if (error) return;
  const pageIds = (data || []).map(r => r.page_id);
  localStorage.setItem('nm-bookmarks', JSON.stringify(pageIds));
  return pageIds;
}

/* ══════════════════════════════════════════════════════════
   FITNESS PROGRESS
══════════════════════════════════════════════════════════ */
async function sbSaveFitnessLog(programId, weekIdx, dayIdx) {
  const user = await sbGetUser();
  if (!user) return;
  await sb.from('fitness_progress').upsert({
    user_id:    user.id,
    program_id: programId,
    week_idx:   weekIdx,
    day_idx:    dayIdx,
    completed_at: new Date().toISOString(),
  }, { onConflict: 'user_id,program_id,week_idx,day_idx' });
}

async function sbSaveActiveProgram(programId) {
  const user = await sbGetUser();
  if (!user) return;
  await sb.from('profiles')
    .update({ active_program: programId, updated_at: new Date().toISOString() })
    .eq('id', user.id);
}

async function sbLoadFitness() {
  const user = await sbGetUser();
  if (!user) return;
  const [{ data: progress }, { data: profile }] = await Promise.all([
    sb.from('fitness_progress')
      .select('program_id,week_idx,day_idx,completed_at')
      .eq('user_id', user.id),
    sb.from('profiles')
      .select('active_program')
      .eq('id', user.id)
      .maybeSingle(),
  ]);
  const fmData = { done: {}, active: profile?.active_program || null };
  (progress || []).forEach(r => {
    fmData.done[`${r.program_id}-w${r.week_idx}-d${r.day_idx}`] = new Date(r.completed_at).getTime();
  });
  localStorage.setItem('nm-fitness', JSON.stringify(fmData));
  return fmData;
}

/* ══════════════════════════════════════════════════════════
   SYNC ALL  (call after login to populate localStorage)
══════════════════════════════════════════════════════════ */
async function sbSyncAll() {
  await Promise.all([sbLoadProfile(), sbLoadBookmarks(), sbLoadFitness()]);
}
