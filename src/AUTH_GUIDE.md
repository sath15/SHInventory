# Authentication Guide

## Getting Started

Your Home Inventory Management System uses Supabase authentication for secure, cross-device data synchronization.

### First Time Users

1. **Sign Up**: Click "Sign Up" on the login screen
2. Enter your full name, email, and password (minimum 6 characters)
3. You'll be automatically signed in after account creation
4. Your inventory will be initialized with sample data

### Returning Users

1. **Sign In**: Enter your email and password on the login screen
2. Your data will be synced from the cloud automatically
3. Any changes you make will be saved across all your devices

## Common Issues

### "Invalid login credentials"
- This means you haven't created an account yet
- Click "Sign Up" to create a new account first

### "Email already registered"
- This email is already in use
- Use the "Sign In" screen with your existing password

## Data Synchronization

- All items are stored in the cloud via Supabase
- Changes sync automatically when you add, edit, or delete items
- Your data persists across browser sessions and devices
- Sign in on any device to access your inventory

## Features

### Table View
- View your inventory organized by category in a clean table format
- Sort items by expiry date within each category
- Quick access to edit and delete actions

### Icon System
- Each item displays a relevant icon based on its name and category
- Color-coded icons for easy visual identification
- Icons include: fruits, vegetables, dairy products, meats, bread, and more

### View Modes
- **Table View**: Categorized table with detailed information
- **Grid View**: Card-based view with visual emphasis on status

## Security

- Passwords are securely hashed and never stored in plain text
- Sessions use secure JWT tokens
- All API calls are authenticated with your access token
- Data is isolated per user - you can only see your own items
