# Jithu George — Personal Portfolio

A static personal portfolio built with plain HTML, CSS, and a tiny optional JavaScript file for one-time scroll reveals. No frameworks, build tools, or external dependencies.

## Files

- `index.html` — Page structure and content
- `style.css` — Colors, typography, layout, restrained motion, and responsive styles
- `script.js` — Vanilla JS for one-time section reveals, the interactive hero particle field, scroll-linked 3D wireframe cube, and desktop vertical sticky project card deck (all content stays visible and usable if JS is disabled or reduced motion is enabled)
- `assets/` — Images and favicon (`favicon.svg`)

All asset links use relative paths so the site works cleanly on both GitHub Pages and AWS EC2 with Nginx.

## Preview Locally

You can open `index.html` directly in your browser, or serve the folder with Python:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Portrait Cutout

The hero uses a transparent background-removed cutout (`assets/profile-cutout.png`) layered over a Vivid Orange geometric frame so your head and shoulders break out past the top edge for a 3D effect. Your original photo is kept in `assets/profile.jpg`.

## Add a Project

1. Open `index.html` and go to the `PROJECTS SECTION`.
2. Copy one `<article class="project-card">...</article>` block.
3. Paste it inside `<div class="projects-grid">`.
4. Add `project-card--featured` to the `<article>` class if you want a Deep Charcoal card instead of Sand Beige.
5. Update the title, badge, index (`P—06`), description, and `<li>` technology tags.
6. To add a screenshot, place the image inside `assets/` and replace the `<div class="media-placeholder">...</div>` block with:
   ```html
   <img src="assets/your-screenshot.png" alt="Short description of the screenshot">
   ```
7. To add a repository link, uncomment the `<a class="project-link">` line and replace the URL.

## Add LinkedIn or Email

In the `CONTACT SECTION` of `index.html`, find the commented-out LinkedIn and Email `<a>` tags, insert your real URL or email address, and remove the `<!--` and `-->` comment markers.

## Change the Colors

Open `style.css` and edit the three variables at the very top:

```css
:root {
  --bg-beige: #F2E8D5;      /* Main background */
  --accent-orange: #FF6B00; /* Buttons, highlights, accents */
  --ink-charcoal: #1C1C1C;  /* Text, navigation, featured cards */
}
```

Keep strong contrast between background and text colors when changing the palette.

## Publish to GitHub Pages

1. Commit and push your changes to your GitHub repository:
   ```bash
   git add .
   git commit -m "Update portfolio"
   git push origin main
   ```
2. On GitHub, open **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/ (root)`, and save.
4. Future pushes to `main` update the site automatically.

## Publish to AWS EC2 with Nginx

Assuming Nginx is already installed on your Ubuntu EC2 instance and configured to serve `/var/www/html` (or your site root):

1. Upload updated files from your computer using `scp`:
   ```bash
   scp -i /path/to/your-key.pem -r index.html style.css script.js assets ubuntu@YOUR_EC2_PUBLIC_IP:/tmp/portfolio/
   ```
2. SSH into your EC2 instance and move the files into the web root:
   ```bash
   ssh -i /path/to/your-key.pem ubuntu@YOUR_EC2_PUBLIC_IP
   sudo cp -r /tmp/portfolio/* /var/www/html/
   sudo rm -rf /tmp/portfolio
   ```
3. Reload Nginx only if you changed Nginx configuration:
   ```bash
   sudo nginx -t && sudo systemctl reload nginx
   ```
