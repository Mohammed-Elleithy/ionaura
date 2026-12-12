# Triad Science: setup guide

This folder is the whole website. Until you add your database keys it runs in **demo mode** (everything saved in the browser), so you can open `index.html` and try it straight away.

Setup takes about 30 minutes. You need: your school's OK, a Supabase account (the database) and a Netlify account (the web host). Both have free plans.

## 1. Get permission
Show your head of department or data protection lead `privacy.html`, fill in the blanks (your name, school, contact email, date) and get a yes before giving the link to students.

## 2. Create the database (Supabase)
1. Go to https://supabase.com, sign up, and click **New project**.
2. Choose a name (e.g. `triad-science`), set a strong database password (save it somewhere safe) and pick an **EU region** (e.g. Frankfurt).
3. When the project is ready, open **SQL Editor → New query**, paste the whole of `schema.sql`, and click **Run**. You should see "Success".

## 3. Let students sign up without email confirmation
Supabase's built-in email service is only for testing: it sends just 2 emails an hour and only to members of your Supabase team. So students would never receive confirmation emails.
- Go to **Authentication → Sign In / Providers → Email** and turn **Confirm email** off. Save.
- Forgotten passwords also need email. Later you can connect a free email service (for example Brevo) under **Authentication → Emails → SMTP Settings**. Until then, a student who forgets their password can make a new account and you can delete the old one under **Authentication → Users**.

## 4. Connect the website to the database
1. In Supabase open **Project Settings → API** (or **Data API**).
2. Copy the **Project URL** and the **anon public** key.
3. Open `config.js` in a text editor and paste them in place of `YOUR-PROJECT...` and `YOUR-ANON-KEY`. Save.

The anon key is designed to be public. The rules in `schema.sql` make sure each student can only see their own work, and teachers only their own classes.

## 5. Put the website online (Netlify)
1. Go to https://app.netlify.com/drop and drag this whole folder onto the page.
2. Netlify gives you a web address such as `https://something.netlify.app`. Create a free Netlify account when asked so the site stays up, and rename it under **Site configuration** if you like (e.g. `triad-science.netlify.app`).
3. Back in Supabase, open **Authentication → URL Configuration** and set **Site URL** to your Netlify address.

## 6. Make yourself the teacher
1. Open your website, click **Create account** and sign up with your own email.
2. In Supabase **SQL Editor**, run this (with your email):
```sql
update public.profiles set role = 'teacher'
where id = (select id from auth.users where email = 'your.email@school.org');
```
3. Log out and back in. You will see the teacher dashboard.

## 7. Start using it
- Create a class. Give students the website address and the class code.
- Students create an account with their full name and the class code.
- Set homework from the **Homework** tab. Check written answers in **Written answers** and change any mark you disagree with.

## House points rule
One house point for every **20 short-answer or multiple-choice questions plus 10 long-answer questions** in a week (Monday to Sunday), each with at least half marks on the first try. Homework questions count. Each question counts once per week; random drills count up to 10 times a week. To change the numbers, edit `RULE` near the top of `app.js`.

## Updating the site later
Change the files, then drag the folder onto your site's **Deploys** page in Netlify again. New chapters go in `chapters/` and are added to `index.html` with one `<script src="chapters/....js"></script>` line.

## Files
- `index.html`: the page and its styles
- `app.js`: logins, student home, homework, teacher dashboard
- `engine.js`: the interactive question engine, sounds and effects
- `backend.js`: talks to Supabase (or the demo storage)
- `chapters/b1.js`: B1 questions and drawings
- `schema.sql`: database tables and security rules
- `config.js`: your Supabase keys
- `privacy.html`: privacy notice for students and parents
- `vendor/`: the Supabase library
