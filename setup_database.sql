-- ================================================
-- Sikko Billing System - MySQL Database Setup
-- Run this in phpMyAdmin (http://localhost/phpmyadmin)
-- Click "SQL" tab -> Paste this -> Click "Go"
-- ================================================

CREATE DATABASE IF NOT EXISTS sikko_billing;
USE sikko_billing;

-- Users table (Login/Register)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    empId VARCHAR(50),
    email VARCHAR(255),
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'employee',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Products table
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    hsn VARCHAR(20),
    price DECIMAL(10,2) NOT NULL,
    unit VARCHAR(20),
    category VARCHAR(100),
    stock INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Invoices table
CREATE TABLE IF NOT EXISTS invoices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    invoiceNo VARCHAR(50) UNIQUE NOT NULL,
    date DATE NOT NULL,
    clientName VARCHAR(255) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    status ENUM('Paid', 'Pending', 'Draft') DEFAULT 'Draft',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Customers table
CREATE TABLE IF NOT EXISTS customers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    email VARCHAR(255),
    gst VARCHAR(20),
    city VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Products table
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    hsn VARCHAR(20),
    price DECIMAL(15, 2),
    unit VARCHAR(50),
    category VARCHAR(100),
    stock INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Invoices table
CREATE TABLE IF NOT EXISTS invoices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    invoiceNo VARCHAR(50) UNIQUE NOT NULL,
    date DATE,
    clientName VARCHAR(255),
    amount DECIMAL(15, 2),
    status VARCHAR(20) DEFAULT 'Draft',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default Admin account
INSERT IGNORE INTO users (name, empId, email, password) 
VALUES ('Admin', '101', 'admin@sikko.com', '123');

-- Insert default products
INSERT IGNORE INTO products (name, hsn, price, unit, category, stock) VALUES
('Ama Organic Certified', '3808', 2250.00, 'Per Pack', 'Organic Certified Agro Chemicals', 100),
('Organic Agro Chemicals', '3808', 2090.00, 'Per Litre', 'Organic Agro Chemicals', 200),
('Agro Chemicals', '3808', 27.00, 'Per Unit', 'Agro Chemicals', 500),
('Fertilizers', '3105', 33.00, 'Per Kg', 'Fertilizers', 1000),
('Seeds', '1209', 88.00, 'Per Kg', 'Seeds', 300),
('Sprayers', '8424', 24.00, 'Per Unit', 'Sprayers', 150),
('FMCG Products', '2106', 10.00, 'Per Unit', 'FMCG', 800),
('Household Products', '3402', 10.00, 'Per Unit', 'Household', 600),
('Sikko Organic Neem Oil', '3808', 450.00, 'Per Litre', 'Organic Certified Agro Chemicals', 500),
('Sikko Bio Pesticide (Beauveria)', '3808', 680.00, 'Per Litre', 'Organic Certified Agro Chemicals', 300),
('Sikko Organic Humic Acid', '3824', 520.00, 'Per Kg', 'Organic Certified Agro Chemicals', 400),
('Sikko Trichoderma Viride', '3808', 380.00, 'Per Kg', 'Organic Certified Agro Chemicals', 350),
('Sikko Organic Growth Promoter', '3808', 750.00, 'Per Litre', 'Organic Agro Chemicals', 200);

SELECT '✅ Database setup complete!' AS Status;
