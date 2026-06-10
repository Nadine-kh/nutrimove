const PROFILE_KEY = 'nm-profile';

const defaultProfile = {
  name: 'Пользователь',
  goal: 'health',
  age: 28,
  gender: 'male',
  height: 170,
  weight: 70,
  activity: 1.55,
  conditions: [],
  diet: 'omnivore',
  restrictions: []
};

function getProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    return raw ? { ...defaultProfile, ...JSON.parse(raw) } : { ...defaultProfile };
  } catch (e) {
    return { ...defaultProfile };
  }
}

function saveProfile(profile) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  // Sync to Supabase if available
  if (typeof sbSaveProfile === 'function') {
    sbSaveProfile(profile).catch(e => console.error('[sb] profile:', e));
  }
}

function updateProfile(partial) {
  saveProfile({ ...getProfile(), ...partial });
}

function calcCalories(profile) {
  const p = profile || getProfile();
  let bmr;
  if (p.gender === 'female') {
    bmr = 10 * p.weight + 6.25 * p.height - 5 * p.age - 161;
  } else {
    bmr = 10 * p.weight + 6.25 * p.height - 5 * p.age + 5;
  }
  const tdee = Math.round(bmr * p.activity);
  const goalMap = { lose: -500, gain: +400, health: 0, energy: +100, recover: 0 };
  const adj = goalMap[p.goal] || 0;
  return Math.max(1200, tdee + adj);
}

function calcProtein(profile) {
  const p = profile || getProfile();
  const coeff = { lose: 1.6, gain: 2.0, health: 1.2, energy: 1.4, recover: 1.8 };
  return Math.round(p.weight * (coeff[p.goal] || 1.4));
}

function calcWater(profile) {
  const p = profile || getProfile();
  const base = p.weight * 30;
  const actAdj = { 1.2: 0, 1.375: 200, 1.55: 400, 1.725: 600, 1.9: 800 };
  const adj = actAdj[p.activity] || 300;
  return Math.round((base + adj) / 100) * 100;
}
