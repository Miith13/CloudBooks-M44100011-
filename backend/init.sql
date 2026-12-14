USE cloudbooks_db;

CREATE TABLE IF NOT EXISTS books (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(255) NOT NULL,
  category    VARCHAR(100) NOT NULL,
  year        INT NOT NULL,
  description TEXT,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT IGNORE INTO books (id, name, category, year, description) VALUES
  (1, 'Something is Killing The Children Volume 1',    'Horror', 2020, 'Her name is Erica Slaughter. She kills monsters. That is all she does, and she bears the cost because it must be done.'),
  (2, 'Wonder Woman by Greg Rucka Omnibus', 'Graphic Novel',2025, 'Experience the debut of Eisner Award-winning Greg Rucka’s iconic run on the Amazon’s greatest warrior.'),
  (3, 'Harleen', 'Graphic Novel',  2020, 'Dr. Harleen Quinzel has a theory: mental illness is a survival mechanism. As she seeks to help the broken souls of Gotham City piece together their sanity she will become the one thing she fears the most: one of them.'),
  (4, 'Atmosphere','Romance', 2025, 'The book centers on Joan Goodwin, a fictional astronaut in NASAs Space Shuttle program in the early 1980s, and her ability to juggle family, romance, and the demands of her new job.'),
  (5, 'Angela: Asgards Assassin - Priceless TP','Graphic Novel', 2015, 'All her life, Angela - finest warrior of the Tenth Realm of Heven - was raised to hate Asgard with every fiber of her being. But Angela has learned the truth about her identity: She is Thors sister. She is an Asgardian. Now, cast out of her home, Angela must strike out on her own!'),
  (6, 'This Is How You Lose The Time War','Science Fiction',  2019, 'Among the ashes of a dying world, an agent of the Commandment finds a letter. It reads: Burn before reading.'),
  (7, 'Carmilla','Horror',  1872, 'In an isolated castle deep in the Austrian forest, Laura leads a solitary life with only her ailing father for company. Until one moonlit night, a horse-drawn carriage crashes into view, carrying an unexpected guest - the beautiful Carmilla. So begins a feverish friendship between Laura and her mysterious, entrancing companion. But as Carmilla becomes increasingly strange and volatile, prone to eerie nocturnal wanderings, Laura finds herself tormented by nightmares and growing weaker by the day.');

  -- ── USERS TABLE ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  email         VARCHAR(255) UNIQUE NOT NULL,        -- No duplicate accounts
  password_hash VARCHAR(255) NOT NULL,               -- NEVER plain text
  full_name     VARCHAR(255) NOT NULL,
  phone         VARCHAR(20),                           -- Optional
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email)                           -- Fast login lookup by email
);


-- ── BORROWING TABLE ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS borrow (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  user_id          INT NOT NULL,
  status           ENUM('pending', 'borrowed', 'returned', 'late')
                   DEFAULT 'pending',
  notes            TEXT,
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_status  (status)
);