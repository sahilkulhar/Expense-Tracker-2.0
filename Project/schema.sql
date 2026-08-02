-- MySQL schema for Expense Tracker 2.0 (updated)
-- Run this to create the database and tables.

CREATE DATABASE IF NOT EXISTS expense_tracker_2;
USE expense_tracker_2;

-- Users and authentication
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  nominee_phone VARCHAR(30),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Security questions and answers (user may answer multiple; answers stored hashed)
CREATE TABLE user_security_answers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  question VARCHAR(255) NOT NULL,
  answer_hash VARCHAR(255) NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Lookup table: categories (acts like an extendable enum)
CREATE TABLE categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(50) NOT NULL UNIQUE,
  label VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Lookup table: payment modes (extendable enum)
CREATE TABLE payment_modes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(50) NOT NULL UNIQUE,
  label VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Expenses
CREATE TABLE expenses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  expense_date DATE NOT NULL,
  amount DECIMAL(14,2) NOT NULL,
  category_id INT NULL,
  payment_mode_id INT NULL,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
  FOREIGN KEY (payment_mode_id) REFERENCES payment_modes(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Loans (both taken and given)
-- direction: 'to' -> user gave loan to someone; 'from' -> user took loan from someone
CREATE TABLE loans (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  counterparty_name VARCHAR(255) NOT NULL,
  direction ENUM('to','from') NOT NULL,
  principal DECIMAL(14,2) NOT NULL,
  is_interest TINYINT(1) DEFAULT 0,
  interest_rate DECIMAL(7,4) DEFAULT 0, -- percentage per annum, e.g., 5.5
  interest_type ENUM('simple','compound') DEFAULT 'simple',
  issued_date DATE NOT NULL,
  tenure_months INT DEFAULT NULL,
  outstanding_amount DECIMAL(14,2) NOT NULL,
  last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  notes TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Repayments / receipts for loans
CREATE TABLE loan_payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  loan_id INT NOT NULL,
  payment_date DATE NOT NULL,
  amount DECIMAL(14,2) NOT NULL,
  direction ENUM('repayment','received') NOT NULL,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (loan_id) REFERENCES loans(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Optional auth log (login/register actions)
CREATE TABLE auth_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  action ENUM('register','login_success','login_failed','forgot_username','forgot_password_attempt') NOT NULL,
  ip VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed sensible categories and payment modes (you can add more rows later)
INSERT INTO categories (code, label) VALUES
  ('food', 'Food & Dining'),
  ('transport', 'Transport'),
  ('groceries', 'Groceries'),
  ('entertainment', 'Entertainment'),
  ('utilities', 'Utilities'),
  ('rent', 'Rent');

INSERT INTO payment_modes (code, label) VALUES
  ('cash','Cash'),
  ('card','Card'),
  ('upi','UPI'),
  ('bank_transfer','Bank Transfer'),
  ('wallet','Mobile Wallet');