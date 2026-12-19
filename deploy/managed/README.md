# Managed hosting with Render

This setup runs the application and PostgreSQL on Render, with no VPS or Replit setup required.

## Before deploying

1. Create a GitHub account if you do not already have one.
2. Create a Render account at https://render.com and sign in with GitHub.
3. Create or identify your Clerk application.
4. Use the same email for `SUPERADMIN_EMAIL` and `VITE_SUPERADMIN_EMAIL`.

Do not send secrets in chat. Enter them only in the Render dashboard.

## Publish the source to GitHub

Create a GitHub repository, then upload the project folder as a repository. In Windows PowerShell, from the project folder:

```powershell
git init
git add .
git commit -m "Prepare Project Faridabad for managed hosting"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git push -u origin main
```

Replace `YOUR_USERNAME` and `YOUR_REPOSITORY` before running the commands. If GitHub prompts for login, complete its browser login flow rather than putting a password in the command.

## Create the services

In Render:

1. Open **Blueprints** and choose **New Blueprint Instance**.
2. Connect the GitHub repository and select `main`.
3. Render will detect `render.yaml` and ask for secret values.
4. Enter the Clerk keys and superadmin email.
5. Leave `PUBLIC_APP_URL` and `CORS_ORIGIN` blank for the first deployment.
6. Select **Apply**.

The Blueprint creates PostgreSQL and the web service. Before the web service starts, Render runs the database migration command.

## Clerk configuration

Set the superadmin user's Clerk public metadata to:

```json
{ "role": "superadmin" }
```

After the first deployment, copy the Render service URL and set `PUBLIC_APP_URL` to it, for example `https://project-faridabad.onrender.com`. Set `CORS_ORIGIN` to the same HTTPS origin. Redeploy the web service.

In Clerk, allow the Render URL and its Clerk proxy path in the application's allowed origins/redirect URLs.

## Verify

Open:

- `https://YOUR-SERVICE.onrender.com/api/healthz`
- `https://YOUR-SERVICE.onrender.com/`

The health endpoint should report a healthy database and the home page should load.

## Updates

Push changes to the `main` branch in GitHub. Render will rebuild and redeploy them. Database migrations run before the updated web service starts.
