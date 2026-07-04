const axios = require('axios');
require('dotenv').config();

const githubClient = axios.create({
  baseURL: 'https://api.github.com',
  headers: {
    'User-Agent': 'github-profile-analyzer',
    ...(process.env.GITHUB_TOKEN
      ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
      : {})
  }
});

async function fetchUser(username) {
  const res = await githubClient.get(`/users/${username}`);
  return res.data;
}

async function fetchUserRepos(username) {
  const res = await githubClient.get(`/users/${username}/repos`, {
    params: { per_page: 100, sort: 'updated' }
  });
  return res.data;
}

module.exports = { fetchUser, fetchUserRepos };