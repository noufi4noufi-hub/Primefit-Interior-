PRIME FIT WEBSITE — FREE GITHUB PAGES + SUPABASE ADMIN UPLOAD

WHAT IS INCLUDED
- index.html: public company portfolio
- style.css: design and responsive layout
- script.js: public project gallery
- admin.html: private upload dashboard
- admin.css / admin.js: dashboard styling and upload functions
- supabase-setup.sql: database and security policies

IMPORTANT
GitHub Pages hosts the website files. Supabase stores project information and media and provides admin login.
Do not put a Supabase service_role key in browser code. Use only the anon/public key.
The Supabase free plan has quotas and file-size limits. Compress photos; keep videos short and small.
The included upload form uploads media to Supabase Storage. The public website automatically reads published projects.
The dashboard currently supports adding and deleting projects. It does not yet remove media files from storage when a project is deleted.

A. CREATE SUPABASE PROJECT
1. Go to https://supabase.com/ and create a free account.
2. Create a new project and save its database password somewhere safe.
3. In Project Settings > API (or Data API / API Keys), copy:
   - Project URL
   - anon/public key (NOT service_role / secret key)
4. Open script.js and admin.js. Replace:
   PASTE_YOUR_SUPABASE_PROJECT_URL_HERE
   PASTE_YOUR_SUPABASE_ANON_PUBLIC_KEY_HERE
   with the same Project URL and anon/public key.

B. CREATE YOUR ADMIN LOGIN
1. In Supabase, open Authentication > Users.
2. Add user / Create new user.
3. Enter your own email and a strong password. Confirm the user if Supabase offers that option.
4. Copy that user's UUID / ID.
5. Open supabase-setup.sql and replace YOUR_AUTH_USER_UUID with the copied UUID.
6. In Supabase > SQL Editor, create a new query, paste the full edited SQL and Run it.

C. CREATE MEDIA STORAGE BUCKET
1. In Supabase > Storage, create a bucket named exactly:
   project-media
2. Set the bucket to PUBLIC (visitors need to view project photographs/videos).
3. Set a sensible file size limit if available. The SQL policies restrict uploads to the admin account.
4. Run the SQL file after creating the bucket, or rerun its storage policy section if needed.

D. PUBLISH ON GITHUB PAGES
1. Sign in at https://github.com/
2. Create a PUBLIC repository named exactly:
   YOUR-GITHUB-USERNAME.github.io
3. Upload all files from this folder into the repository root:
   index.html, style.css, script.js, admin.html, admin.css, admin.js
   (README-SETUP.txt and supabase-setup.sql can also be uploaded, but do not expose sensitive passwords.)
4. Repository > Settings > Pages.
5. Under Build and deployment choose "Deploy from a branch".
6. Select branch "main" and folder "/ (root)", then Save.
7. Wait a few minutes. Public site:
   https://YOUR-GITHUB-USERNAME.github.io/
8. Admin dashboard:
   https://YOUR-GITHUB-USERNAME.github.io/admin.html

E. USING THE ADMIN DASHBOARD
1. Open the /admin.html address.
2. Sign in with the admin email/password created in Supabase.
3. Add project name, category and description.
4. Select multiple photos/videos from your device.
5. Click Upload and publish project.
6. Refresh the public website to see the new project.

CUSTOMISE BEFORE LAUNCH
1. Replace the WhatsApp number in script.js. Use country code + number, digits only.
   Example format for India: 919876543210
2. Replace the sample WhatsApp link in index.html if desired (script.js sets it on page load).
3. Replace the hero background image URL in style.css with one of your own licensed project photos.
4. Replace the sample company wording if needed.
5. Test the site on mobile before sharing it with customers.

PHOTO / VIDEO NOTES
- GitHub Pages does not have a built-in upload panel. The separate admin page connects to Supabase to provide that feature.
- Images and videos are stored in Supabase Storage, not in your GitHub repository.
- Large video files can use up free storage/bandwidth quickly. Prefer compressed MP4 videos and web-optimised JPEG/WebP photos.
- Do not share the admin login. Do not publish private customer information or photos without permission.
