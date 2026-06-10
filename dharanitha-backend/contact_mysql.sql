-- Create Database
CREATE DATABASE IF NOT EXISTS dharanitha_contact;
USE dharanitha_contact;

-- Create Contacts Table
CREATE TABLE IF NOT EXISTS contacts (
    ContactId INT PRIMARY KEY AUTO_INCREMENT,
    FullName VARCHAR(100) NOT NULL,
    Email VARCHAR(100) NOT NULL,
    Phone VARCHAR(20),
    Subject VARCHAR(200) DEFAULT 'General Inquiry',
    Message TEXT NOT NULL,
    CreatedDate TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert Sample Data
INSERT INTO contacts (FullName, Email, Phone, Subject, Message) VALUES
('John Doe', 'john@example.com', '123-456-7890', 'Web Development Inquiry', 'Looking for website development services'),
('Jane Smith', 'jane@example.com', NULL, 'Support Request', 'Need technical support for my application');

-- View Data
SELECT * FROM contacts;