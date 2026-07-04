const pool = require('../config/db');
const { fetchUser, fetchUserRepos } = require('./github.service');

function yearsBetween(start, end) {
  const diffMs = end - start;
  return diffMs / (1000 * 60 * 60 * 24 * 365.25);
}

function computeLanguageStats(repos) {
  const langCount = {};
  let totalStars = 0;

  for (const repo of repos) {
    const lang = repo.language || 'Unknown';
    langCount[lang] = (langCount[lang] || 0) + 1;
    totalStars += repo.stargazers_count || 0;
  }

  let mostUsedLanguage = null;
  let maxCount = 0;
  for (const [lang, count] of Object.entries(langCount)) {
    if (count > maxCount) {
      maxCount = count;
      mostUsedLanguage = lang;
    }
  }

  const averageStars = repos.length ? totalStars / repos.length : 0;

  return { mostUsedLanguage, totalStars, averageStars };
}

async function analyzeAndSaveProfile(username, { force = false } = {}) {
  const conn = await pool.getConnection();
  try {
    if (!force) {
      const [existing] = await conn.query(
        'SELECT * FROM github_profiles WHERE username = ?',
        [username]
      );
      if (existing.length > 0) {
        return existing[0];
      }
    }

    const user = await fetchUser(username);
    const repos = await fetchUserRepos(username);

    const createdAt = new Date(user.created_at);
    const now = new Date();
    const accountAgeYears = yearsBetween(createdAt, now);

    const followers = user.followers || 0;
    const following = user.following || 0;
    const publicRepos = user.public_repos || 0;
    const publicGists = user.public_gists || 0;

    const popularityScore = followers + publicRepos * 0.5;
    const ratio =
      following === 0 ? followers : followers / following;

    const { mostUsedLanguage, totalStars, averageStars } =
      computeLanguageStats(repos);

    const analyzedAt = new Date();

    const payload = [
      user.login,
      user.name || null,
      user.avatar_url || null,
      user.html_url || null,
      user.bio || null,
      user.location || null,
      publicRepos,
      followers,
      following,
      publicGists,
      createdAt,
      accountAgeYears.toFixed(2),
      popularityScore.toFixed(2),
      ratio.toFixed(2),
      mostUsedLanguage,
      totalStars,
      averageStars.toFixed(2),
      analyzedAt
    ];

    const sql = `
      INSERT INTO github_profiles (
        username, name, avatar_url, profile_url, bio, location,
        public_repos, followers, following, public_gists,
        account_created_at, account_age_years, popularity_score,
        followers_to_following_ratio, most_used_language,
        total_stars, average_stars_per_repo, analyzed_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        name = VALUES(name),
        avatar_url = VALUES(avatar_url),
        profile_url = VALUES(profile_url),
        bio = VALUES(bio),
        location = VALUES(location),
        public_repos = VALUES(public_repos),
        followers = VALUES(followers),
        following = VALUES(following),
        public_gists = VALUES(public_gists),
        account_created_at = VALUES(account_created_at),
        account_age_years = VALUES(account_age_years),
        popularity_score = VALUES(popularity_score),
        followers_to_following_ratio = VALUES(followers_to_following_ratio),
        most_used_language = VALUES(most_used_language),
        total_stars = VALUES(total_stars),
        average_stars_per_repo = VALUES(average_stars_per_repo),
        analyzed_at = VALUES(analyzed_at)
    `;

    await conn.query(sql, payload);

    const [rows] = await conn.query(
      'SELECT * FROM github_profiles WHERE username = ?',
      [username]
    );
    return rows[0];
  } finally {
    conn.release();
  }
}

async function getAllProfiles() {
  const [rows] = await pool.query(
    'SELECT * FROM github_profiles ORDER BY popularity_score DESC'
  );
  return rows;
}

async function getProfileByUsername(username) {
  const [rows] = await pool.query(
    'SELECT * FROM github_profiles WHERE username = ?',
    [username]
  );
  return rows[0] || null;
}

module.exports = {
  analyzeAndSaveProfile,
  getAllProfiles,
  getProfileByUsername
};