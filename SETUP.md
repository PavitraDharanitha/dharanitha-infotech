# Dharanitha InfoTech - Complete Setup Guide

## Project Structure

```
dharanitha-infotech/
├── Frontend (HTML, CSS, JS)
│   ├── index.html
│   ├── about.html
│   ├── contact.html          # Contact form connects to backend
│   ├── services.html
│   ├── portfolio.html
│   ├── css/style.css
│   └── js/script.js
│
├── Backend (C# .NET 8.0)
│   └── dharanitha-backend/
│       ├── Program.cs        # API endpoints + config
│       ├── ContactAPI.csproj # Project file
│       ├── appsettings.json  # Database connection config
│       ├── contact_mysql.sql # Database schema
│       └── Properties/
│           └── launchSettings.json # Port 5000 config
│
└── SETUP.md                  # This file
```

---

## Prerequisites

Before starting, ensure you have:
1. **MySQL Server** installed and running on `localhost:3306`
2. **.NET 8.0 SDK** installed
3. **VS Code** or any text editor for frontend changes

---

## Step 1: Set Up MySQL Database

### Option A: Using MySQL Command Line

1. Open your MySQL Command Prompt or terminal
2. Connect to MySQL:
   ```bash
   mysql -u root -p
   ```
   (Press Enter when prompted for password if using default MySQL setup)

3. Run the SQL script to create the database and table:
   ```sql
   CREATE DATABASE IF NOT EXISTS dharanitha_contact;
   USE dharanitha_contact;

   CREATE TABLE IF NOT EXISTS contacts (
       ContactId INT PRIMARY KEY AUTO_INCREMENT,
       FullName VARCHAR(100) NOT NULL,
       Email VARCHAR(100) NOT NULL,
       Phone VARCHAR(20),
       Subject VARCHAR(200) DEFAULT 'General Inquiry',
       Message TEXT NOT NULL,
       CreatedDate TIMESTAMP DEFAULT CURRENT_TIMESTAMP
   );
   ```

4. Verify the table was created:
   ```sql
   SELECT * FROM dharanitha_contact.contacts;
   ```

### Option B: Using MySQL Workbench

1. Open MySQL Workbench
2. Click on your local connection
3. Go to File → Open SQL Script
4. Select `dharanitha-backend/contact_mysql.sql`
5. Click Execute (↨ button)

---

## Step 2: Configure Database Connection

The backend automatically uses this connection string from `appsettings.json`:

```json
"Server=localhost;Database=dharanitha_contact;Uid=root;Pwd=;"
```

**If your MySQL has a password, update it:**

Edit `dharanitha-backend/appsettings.json`:
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=dharanitha_contact;Uid=root;Pwd=YOUR_PASSWORD;"
  },
  ...
}
```

---

## Step 3: Run the Backend

### Step 3a: Build the Backend
```bash
cd dharanitha-backend
dotnet build
```

You should see: `Build succeeded in X.Xs`

### Step 3b: Run the Backend Server
```bash
dotnet run
```

You should see:
```
info: Microsoft.Hosting.Lifetime[14]
      Now listening on: http://localhost:5000
```

**Keep this terminal open!** The backend must be running for the frontend to send contact form data.

---

## Step 4: Access the Frontend

### Option A: Using a Local Server (Recommended)

1. Install Python (if not already installed)
2. Open a new terminal in the project root directory
3. Run a local server:

   **For Python 3:**
   ```bash
   python -m http.server 8000
   ```

   **For Node.js (if installed):**
   ```bash
   npx http-server
   ```

4. Open your browser and go to:
   - `http://localhost:8000` (Python)
   - `http://localhost:8080` (Node.js)

5. Navigate to the **Contact** page to test the integration

### Option B: Open Directly in Browser

Simply open `index.html` in your browser by double-clicking it.
*(Note: CORS may have issues with the `file://` protocol)*

---

## Step 5: Test the Integration

### Test 1: Verify Backend is Running
- Open your browser and go to: `http://localhost:5000/`
- You should see:
  ```json
  {
    "message": "Dharanitha InfoTech Contact API is running!",
    "endpoints": {
      "get_contacts": "GET /api/contact",
      "submit_contact": "POST /api/contact"
    }
  }
  ```

### Test 2: Check Browser Console
1. Go to the Contact page: `http://localhost:8000/contact.html`
2. Press `F12` to open Developer Tools → Console tab
3. You should see: `✅ Backend is running: Dharanitha InfoTech Contact API is running!`
4. If you see a warning, make sure the backend is running on port 5000

### Test 3: Submit Contact Form
1. Fill out the contact form with:
   - Full Name: Test User
   - Email: test@example.com
   - Message: This is a test message

2. Click "Send Message"
3. You should see: **"Success! Thank you! Your message has been sent successfully."**

### Test 4: Verify Data in Database
```bash
mysql -u root -p
USE dharanitha_contact;
SELECT * FROM contacts;
```

You should see your test message in the database!

---

## Troubleshooting

### Issue: Backend fails to start
**Error:** `Address already in use: http://localhost:5000`
**Solution:** 
- The port 5000 is already in use
- Kill the process using port 5000 or use a different port
- Or wait a few seconds and restart

### Issue: DATABASE CONNECTION ERROR
**Error:** `Unable to connect to any of the specified MySQL hosts`
**Solution:**
- Verify MySQL is running: `mysql -u root -p`
- Check connection string in `appsettings.json`
- Ensure database `dharanitha_contact` exists: `SHOW DATABASES;`

### Issue: Form submission shows "Connection Error"
**Error:** `Cannot connect to server`
**Solution:**
- Backend must be running on port 5000
- Check browser console (F12) for exact error
- Verify CORS is enabled (it is in the backend)
- Try accessing `http://localhost:5000` directly in browser

### Issue: Database table not found
**Error:** `Unknown table 'dharanitha_contact.contacts'`
**Solution:**
- Re-run the SQL script from Step 1
- Verify you're using the correct database: `USE dharanitha_contact;`

---

## API Endpoints

The backend exposes these endpoints:

### 1. Check Backend Status
```
GET http://localhost:5000/
```

### 2. Get All Contacts
```
GET http://localhost:5000/api/contact
```

### 3. Submit New Contact
```
POST http://localhost:5000/api/contact
Content-Type: application/json

{
  "FullName": "John Doe",
  "Email": "john@example.com",
  "Phone": "+1-555-0123",
  "Subject": "Web Development Inquiry",
  "Message": "I need a website built for my business"
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "Thank you! Your message has been sent successfully.",
  "data": null
}
```

**Response (Error):**
```json
{
  "success": false,
  "message": "Please fill all required fields",
  "data": null
}
```

---

## Quick Start Summary

1. **Terminal 1 - Start Backend:**
   ```bash
   cd dharanitha-backend
   dotnet run
   ```

2. **Terminal 2 - Start Frontend Server:**
   ```bash
   python -m http.server 8000
   ```

3. **Browser:**
   - Go to `http://localhost:8000/contact.html`
   - Submit the contact form
   - Data appears in MySQL database ✓

---

## Environment Details

- **Frontend:** Plain HTML/CSS/JavaScript (Bootstrap 5.3)
- **Backend:** C# .NET 8.0 ASP.NET Core
- **Database:** MySQL 8.0
- **Frontend Port:** 8000 (configurable)
- **Backend Port:** 5000 (configured in `Properties/launchSettings.json`)
- **CORS:** Enabled for all origins (localhost development)

---

## File Descriptions

| File | Purpose |
|------|---------|
| `dharanitha-backend/Program.cs` | Backend API endpoints, CORS config, database helper |
| `dharanitha-backend/appsettings.json` | Database connection string and logging config |
| `dharanitha-backend/ContactAPI.csproj` | C# project file with MySql.Data dependency |
| `dharanitha-backend/contact_mysql.sql` | SQL script to create database and tables |
| `dharanitha-backend/Properties/launchSettings.json` | Port 5000 configuration |
| `contact.html` | Frontend contact form |
| `js/script.js` | Form validation, API communication, UI helpers |
| `css/style.css` | Styling for all pages |

---

## Next Steps

- ✅ Database connected
- ✅ Backend API running on port 5000
- ✅ Frontend submitting data correctly
- 📝 Consider adding:
  - Admin panel to view submitted contacts
  - Email notifications when form is submitted
  - Form submission rate limiting
  - Validation on backend (currently frontend only)

---

**Happy coding! 🚀**
