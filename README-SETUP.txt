i love you, by ASG — Cloudflare Worker scrapbook

IMPORTANT:
- This package uses a server-side password check. Do not add a password to app.html or login.html.
- Upload these files to the ROOT of your GitHub repository, preserving the public folder.
- Set two Cloudflare Worker secrets before publishing:
  SITE_PASSWORD = the shared password you choose
  SESSION_SECRET = a long random secret (at least 32 random characters)
- Do not commit either secret to GitHub.
- The site uses a 7-day secure, HttpOnly session cookie.
- The repository can remain private; Cloudflare must be connected to it with access granted by you.
- Add photos under public/photos named photo-1.jpg through photo-4.jpg.
- Before sharing, test the login from a private/incognito browser window.
Initial Cloudfare deployment 
