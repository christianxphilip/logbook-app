# 👤 Create Admin User Guide

## Quick Start

### Option 1: Use the UI (Recommended - Easiest!)

1. **Start the application:**
   ```bash
   cd logbook-app
   ./start.sh
   ```

2. **Open the login page:**
   ```
   http://localhost:5173/login
   ```

3. **Click "Register" tab**

4. **Fill in the form:**
   - Username: `admin` (or whatever you want)
   - Password: `admin123` (or whatever you want)

5. **Click "Register"**

6. **Done!** You're now logged in and can access the dashboard.

---

### Option 2: Use the Seed Script

1. **Make sure the app is running:**
   ```bash
   ./start.sh
   ```

2. **In a new terminal, run the seed script:**
   ```bash
   cd logbook-app/backend
   docker-compose exec backend node seed-admin.js
   ```

   **Or with custom credentials:**
   ```bash
   docker-compose exec backend node seed-admin.js myusername mypassword
   ```

3. **Done!** The admin user is created.

---

### Option 3: Use curl (API)

```bash
# Make sure the app is running first
curl -X POST http://localhost:9000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "admin123"
  }'
```

---

## Troubleshooting

### Error: "User already exists"

**Solution 1: Login with existing credentials**
- Try logging in with the existing username/password

**Solution 2: Use a different username**
- Register with a different username

**Solution 3: Delete and recreate**

1. **Connect to MongoDB:**
   ```bash
   docker-compose exec mongodb mongosh logbook
   ```

2. **Delete all users:**
   ```javascript
   db.users.deleteMany({})
   ```

3. **Exit MongoDB:**
   ```javascript
   exit
   ```

4. **Register again** using any method above

---

### Error: "Cannot connect to MongoDB"

**Make sure the application is running:**
```bash
cd logbook-app
./start.sh
```

Wait for all containers to be ready (you'll see "✅ All services are up!").

---

### Error: "Connection refused"

**Check if containers are running:**
```bash
docker-compose ps
```

You should see:
- `backend` - Up
- `frontend` - Up
- `mongodb` - Up

**If not running:**
```bash
./start.sh
```

---

## Multiple Admin Users

To create multiple admin users:

**Method 1: Use UI**
- Register each user via http://localhost:5173/login

**Method 2: Use seed script multiple times**
```bash
# First admin
docker-compose exec backend node seed-admin.js admin1 password1

# Second admin
docker-compose exec backend node seed-admin.js admin2 password2

# Third admin
docker-compose exec backend node seed-admin.js admin3 password3
```

**Method 3: Use curl**
```bash
# First admin
curl -X POST http://localhost:9000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"admin1","password":"password1"}'

# Second admin
curl -X POST http://localhost:9000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"admin2","password":"password2"}'
```

---

## Verify Admin Access

1. **Login:**
   - Go to: http://localhost:5173/login
   - Enter username and password
   - Click "Login"

2. **Access Dashboard:**
   - After login, you should be redirected to the dashboard
   - Or manually go to: http://localhost:5173/dashboard

3. **You should see:**
   - Total logs count
   - Total discrepancy
   - Average discrepancy
   - Total expenses
   - Recent logs list

---

## Security Best Practices

### ⚠️ Change Default Passwords

If you used default credentials (`admin` / `admin123`):

1. **For production, use strong passwords:**
   - At least 12 characters
   - Mix of uppercase, lowercase, numbers, symbols
   - Example: `Admin@2025!Secure`

2. **Don't use these credentials in production:**
   - `admin` / `admin123`
   - `admin` / `password`
   - `user` / `user123`

### 🔐 Password Guidelines

**Good passwords:**
- `EsproAdmin2025!`
- `LogBook@Secure#2025`
- `MyStr0ng!P@ssw0rd`

**Bad passwords:**
- `admin123`
- `password`
- `12345678`

---

## FAQ

### Q: Can I delete an admin user?

**A: Yes, via MongoDB:**
```bash
docker-compose exec mongodb mongosh logbook
```
```javascript
db.users.deleteOne({ username: "admin" })
exit
```

### Q: Can I change a password?

**A: Yes, but requires manual update in MongoDB:**
```bash
docker-compose exec mongodb mongosh logbook
```

Then use bcrypt to hash new password (you'll need to do this in a Node.js script).

**Easier way:** Delete the user and recreate with new password.

### Q: How many admin users can I create?

**A:** Unlimited! Create as many as you need.

### Q: Can non-admin users create logs?

**A:** Yes! Log entry and history are public. Only the dashboard requires admin login.

### Q: What if I forget my password?

**A:** Currently, you'll need to:
1. Connect to MongoDB
2. Delete the user
3. Recreate with a new password

**Future feature:** Password reset functionality could be added.

---

## Quick Reference

| Method | Difficulty | Time | Best For |
|--------|-----------|------|----------|
| **UI Registration** | ⭐ Easy | 1 min | First-time setup |
| **Seed Script** | ⭐⭐ Medium | 2 min | Multiple users |
| **curl** | ⭐⭐ Medium | 1 min | Automation |

---

## Summary

**Fastest way:**
1. Run `./start.sh`
2. Go to http://localhost:5173/login
3. Click "Register"
4. Enter username and password
5. Done! ✅

---

**Need Help?** Check the main README.md or contact support.

**Version:** 2.7.1  
**Last Updated:** January 2025

