# Apni Kiryana
`customer/` and `admin/` are two static sites sharing one Supabase project. Not yet deployed or tested against a live database.

## 1. Supabase
1. SQL Editor: run `supabase/migration.sql` once, on a project without these tables. If you have a Phase 1 schema, do NOT run it; send that schema to be adapted.
2. Authentication > Users > Add user: your admin email and a strong password (auto-confirm).
3. SQL Editor: `insert into admins select id from auth.users where email='YOUR_ADMIN_EMAIL';`
4. Keep the Email provider enabled; turn off "Allow new users to sign up" only if Google sign-ups still work in your test.

## 2. Google sign-in
1. console.cloud.google.com > New project.
2. Google Auth Platform: set up Branding and Audience (External), scopes openid, email, profile. No extra API needs enabling for basic sign-in.
3. Clients > Create client > Web application. Authorized JavaScript origins: your shop URL and http://localhost:3000. Redirect URI: `https://YOUR-PROJECT.supabase.co/auth/v1/callback`.
4. Supabase > Authentication > Providers > Google: paste Client ID and Client Secret, enable. The secret goes only here.
5. Before launch, publish the app under Audience.
Admin uses email + password only, so it needs no Google setup.

## 3. GitHub
Create an empty private repository, then in this folder:

    git init
    git add .
    git commit -m "Grocery app"
    git branch -M main
    git remote add origin https://github.com/YOU/kiryana.git
    git push -u origin main

## 4. Vercel (import the same repository twice)
For each project: Root Directory `customer` or `admin`; Framework "Other"; Build Command `node build.js`; Output Directory `.`;
environment variables `SUPABASE_URL` and `SUPABASE_ANON_KEY` (anon/publishable key only, never service_role). Deploy.
Domains: add shop.example.com to the customer project and admin.example.com to admin (use your own domain), then create the DNS records Vercel shows.
Supabase > Authentication > URL Configuration: Site URL `https://shop.example.com`; Redirect URLs: that, your vercel.app URL and `http://localhost:3000`.
Add the live shop origin to the Google client. Redeploy after changing variables.

## Run locally
In a site folder, with both variables set: `node build.js && npx serve -l 3000` (run one site at a time).

## 5. Test (with your own accounts)
1. Admin: wrong password fails; right password opens dashboard; a non-admin is refused.
2. Add a category and a product with image and stock.
3. Shop: search, open the product, add to cart, sign in with Google, place an order.
4. Stock drops; ordering more than stock fails.
5. Admin: change status; shop: Refresh status. Cancel another order and check stock returns.
6. Mark delivered, record cash or udhaar; add a repayment; check balance and report.
7. With a second Google account, confirm the first account's orders are not visible.

## Limits
Cash on delivery only online. Lists and totals cover at most 1000 rows (Supabase default).
