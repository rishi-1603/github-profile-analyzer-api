CREATE DATABASE IF NOT EXISTS github_profile_analyzer;
USE github_profile_analyzer;

CREATE TABLE IF NOT EXISTS github_profiles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(255) NOT NULL UNIQUE,
  name VARCHAR(255),
  avatar_url TEXT,
  profile_url TEXT,
  bio TEXT,
  location VARCHAR(255),
  public_repos INT,
  followers INT,
  following INT,
  public_gists INT,
  account_created_at DATETIME,
  account_age_years DECIMAL(5,2),
  popularity_score DECIMAL(10,2),
  followers_to_following_ratio DECIMAL(10,2),
  most_used_language VARCHAR(100),
  total_stars INT,
  average_stars_per_repo DECIMAL(10,2),
  analyzed_at DATETIME NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);