const {
  analyzeAndSaveProfile,
  getAllProfiles,
  getProfileByUsername
} = require('../services/profile.service');

async function analyzeProfile(req, res) {
  // Log when the controller is hit (for debugging)
  console.log('analyzeProfile called for', req.params.username);

  const { username } = req.params;
  const force = req.query.force === 'true';

  if (!username) {
    return res.status(400).json({ message: 'Username is required' });
  }

  try {
    const profile = await analyzeAndSaveProfile(username, { force });
    res.json(profile);
  } catch (err) {
    // If GitHub returns 404
    if (err.response && err.response.status === 404) {
      return res.status(404).json({ message: 'GitHub user not found' });
    }

    // Log any other error for debugging
    console.error('Error in analyzeProfile:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
}

async function listProfiles(req, res) {
  try {
    const profiles = await getAllProfiles();
    res.json(profiles);
  } catch (err) {
    console.error('Error in listProfiles:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
}

async function getProfile(req, res) {
  const { username } = req.params;

  try {
    const profile = await getProfileByUsername(username);
    if (!profile) {
      return res
        .status(404)
        .json({ message: 'Profile not analyzed yet' });
    }
    res.json(profile);
  } catch (err) {
    console.error('Error in getProfile:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
}

module.exports = {
  analyzeProfile,
  listProfiles,
  getProfile
};