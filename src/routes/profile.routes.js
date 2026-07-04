const express = require('express');
const router = express.Router();
const {
  analyzeProfile,
  listProfiles,
  getProfile
} = require('../controllers/profile.controller');

router.post('/profiles/analyze/:username', analyzeProfile);
router.get('/profiles', listProfiles);
router.get('/profiles/:username', getProfile);

module.exports = router;