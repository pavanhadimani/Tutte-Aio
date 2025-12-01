-- Run these commands in MySQL Workbench or phpMyAdmin to reset password and create database

-- Option 1: If you want to set a new simple password for root
ALTER USER 'root'@'localhost' IDENTIFIED BY 'newpassword';
FLUSH PRIVILEGES;

-- Option 2: Create a new user specifically for this project (RECOMMENDED)
CREATE DATABASE IF NOT EXISTS citnc_erp;
CREATE USER 'erp_admin'@'localhost' IDENTIFIED BY 'erp_pass_123';
GRANT ALL PRIVILEGES ON citnc_erp.* TO 'erp_admin'@'localhost';
FLUSH PRIVILEGES;

-- After running Option 2, update backend/.env with:
-- DATABASE_URL="mysql://erp_admin:erp_pass_123@localhost:3306/citnc_erp"

-- Verify the user was created:
SELECT User, Host FROM mysql.user WHERE User='erp_admin';
