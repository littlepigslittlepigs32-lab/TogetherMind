# 🚀 Quick Start Guide for TogetherMind

## Step 1: Set up your Supabase Database

1. **Create a Supabase Account** (if you don't have one)
   - Go to https://supabase.com
   - Sign up for a free account

2. **Create a New Project**
   - Click "New Project"
   - Choose a name, password, and region
   - Wait for the project to be created (takes about 2 minutes)

3. **Get Your API Keys**
   - Go to Settings → API
   - Copy your:
     - Project URL (looks like: https://xxxxx.supabase.co)
     - Anon Key (a long string starting with "eyJ...")

4. **Set Up Database Tables**
   - Go to SQL Editor
   - Open the file `supabase-schema.sql` from this project
   - Copy all the SQL code
   - Paste it in the SQL editor
   - Click "Run" to create all tables

## Step 2: Configure Your Application

1. **Create Environment File**
   - Create a new file called `.env.local` in the project root
   - Add your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=your-project-url-here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

## Step 3: Run the Application

Open a terminal in the project folder and run:

```bash
# Start the development server
npm run dev
```

## Step 4: Open Your Application

Open your browser and go to: http://localhost:3000

## 🎉 You're Ready!

1. Click "Get Started Free" to create an account
2. Start tracking your mood, writing journal entries, and setting wellness goals!

## Troubleshooting

### If you get dependency errors:
```bash
npm install --legacy-peer-deps
```

### If the app doesn't connect to Supabase:
- Double-check your `.env.local` file has the correct URL and key
- Make sure you ran the SQL schema in Supabase
- Check that Row Level Security is enabled on your tables

### Test Credentials (for development)
You can create a test account with any email, or use:
- Email: test@example.com
- Password: TestPass123!

## Features to Try

1. **Landing Page** - View the beautiful landing page at `/`
2. **Sign Up** - Create a new account at `/signup`
3. **Dashboard** - Your personal dashboard at `/dashboard`
4. **Mood Tracker** - Log your daily mood at `/mood-tracker`
5. **Journal** - Write personal entries at `/journal`
6. **Goals** - Set and track goals at `/goals`

## Need Help?

- Check the README.md for detailed documentation
- Review the supabase-schema.sql for database structure
- All components are in the `/components` folder
- Pages are in the `/app` folder

Happy tracking! 🌟
