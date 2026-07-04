# GitHub Profile Analyzer API

A backend service built with **Node.js**, **Express.js**, and **MySQL** that fetches a GitHub user's public profile data, calculates useful insights (popularity score, follower ratios, language usage, etc.), and stores the results in a MySQL database for later retrieval.

---

## Tech Stack

- **Node.js** + **Express.js** — REST API server
- **MySQL** (via `mysql2`) — data storage
- **Axios** — calls to the GitHub public API
- **dotenv** — environment variable management
- **nodemon** — auto-restart during development

---

## Features

- Fetch a GitHub user's public profile data by username
- Calculate and store insights, including:
  - Public repository count
  - Followers / following count
  - Public gists count
  - Account age (in years)
  - Popularity score
  - Followers-to-following ratio
  - Most used language
  - Total stars across repos
  - Average stars per repo
- Store analyzed profile data in MySQL (insert or update if already analyzed)
- Retrieve a list of all previously analyzed profiles
- Retrieve a single analyzed profile by username

---

## Project Structure

```
github-profile-analyzer-api/
├── src/
│   ├── config/
│   │   └── db.js                # MySQL connection setup
│   ├── controllers/
│   │   └── profile.controller.js
│   ├── routes/
│   │   └── profile.routes.js
│   ├── services/
│   │   ├── github.service.js    # Calls to GitHub API
│   │   └── profile.service.js   # Insight calculations + DB operations
│   ├── app.js
│   └── server.js
├── db_export.sql                # Database schema
├── package.json
├── .gitignore
└── README.md
```

---

## Prerequisites

Before running this project, make sure you have installed:

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [MySQL Server](https://dev.mysql.com/downloads/) (v8 recommended) and a client such as MySQL Workbench
- [Git](https://git-scm.com/)

---

## Setup Instructions

### 1. Clone the repository

```bash
git clone https://github.com/rishi-1603/github-profile-analyzer-api.git
cd github-profile-analyzer-api
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up the MySQL database

Open MySQL Workbench (or any MySQL client) and run the SQL script provided in `db_export.sql`:

```sql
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
```

Or simply run the whole file directly:

```bash
mysql -u root -p < db_export.sql
```

### 4. Configure environment variables

Create a `.env` file in the project root (this file is git-ignored and should **never** be committed):

```dotenv
PORT=3000

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=github_profile_analyzer

GITHUB_TOKEN=
```

| Variable       | Description                                              |
|----------------|-----------------------------------------------------------|
| `PORT`         | Port the Express server runs on                            |
| `DB_HOST`      | MySQL host (usually `localhost`)                           |
| `DB_USER`      | MySQL username                                              |
| `DB_PASSWORD`  | MySQL password for that user                                |
| `DB_NAME`      | Database name (must match the one created in step 3)       |
| `GITHUB_TOKEN` | Optional GitHub personal access token, raises API rate limits |

### 5. Run the server

For development (auto-restarts on file changes):

```bash
npm run dev
```

For production:

```bash
npm start
```

You should see:

```
Server listening on port 3000
```

---

## API Endpoints

Base URL (local): `http://localhost:3000`

### 1. Analyze a GitHub profile

Fetches the profile from GitHub, calculates insights, and saves/updates it in the database.

```
POST /api/profiles/analyze/:username
```

**Example:**
```
POST http://localhost:3000/api/profiles/analyze/octocat
```

**Sample response:**
```json
{
  "id": 1,
  "username": "octocat",
  "name": "The Octocat",
  "avatar_url": "https://avatars.githubusercontent.com/u/583231?v=4",
  "profile_url": "https://github.com/octocat",
  "bio": null,
  "location": "San Francisco",
  "public_repos": 8,
  "followers": 23166,
  "following": 9,
  "public_gists": 8,
  "account_created_at": "2011-01-25T18:44:36.000Z",
  "account_age_years": "15.44",
  "popularity_score": "23170.00",
  "followers_to_following_ratio": "2574.00",
  "most_used_language": "Unknown",
  "total_stars": 21652,
  "average_stars_per_repo": "2706.50",
  "analyzed_at": "2026-07-04T14:03:05.000Z"
}
```

### 2. Get all analyzed profiles

```
GET /api/profiles
```

Returns an array of all previously analyzed profiles stored in the database.

### 3. Get a single analyzed profile

```
GET /api/profiles/:username
```

**Example:**
```
GET http://localhost:3000/api/profiles/octocat
```

Returns the stored data for that specific username, or a 404 if it hasn't been analyzed yet.

---

## Database Schema

See [`db_export.sql`](./db_export.sql) for the full schema. Summary:

**Table: `github_profiles`**

| Column                         | Type          | Notes                        |
|--------------------------------|---------------|-------------------------------|
| id                              | INT           | Primary key, auto increment  |
| username                        | VARCHAR(255)  | Unique                        |
| name                             | VARCHAR(255)  |                                |
| avatar_url                      | TEXT          |                                |
| profile_url                     | TEXT          |                                |
| bio                              | TEXT          |                                |
| location                         | VARCHAR(255)  |                                |
| public_repos                    | INT           |                                |
| followers                       | INT           |                                |
| following                        | INT           |                                |
| public_gists                    | INT           |                                |
| account_created_at              | DATETIME      |                                |
| account_age_years               | DECIMAL(5,2)  |                                |
| popularity_score                | DECIMAL(10,2) |                                |
| followers_to_following_ratio    | DECIMAL(10,2) |                                |
| most_used_language              | VARCHAR(100)  |                                |
| total_stars                     | INT           |                                |
| average_stars_per_repo          | DECIMAL(10,2) |                                |
| analyzed_at                     | DATETIME      |                                |
| created_at                      | TIMESTAMP     | Auto set on insert            |
| updated_at                      | TIMESTAMP     | Auto updated on row update    |

---

## Notes

- The GitHub public API has a rate limit of 60 requests/hour for unauthenticated requests. Setting `GITHUB_TOKEN` in `.env` raises this limit significantly.
- Analyzing the same username twice updates the existing row rather than creating a duplicate.

---

## Author

Built by [rishi-1603](https://github.com/rishi-1603)
