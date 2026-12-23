# MultiAngle Studio Website

The website for **MultiAngle Studio** by JPHON: live production, instant replay and PTZ AI tracking software for churches and sports.

It is hosted free on **GitHub Pages**. There is no server or database: all text lives in one file (`docs/data/content.json`) and you edit it in the built-in **Admin panel**.

- Live site: **https://jijialbor.github.io/MultiAngle-Studio/**
- Admin: **https://jijialbor.github.io/MultiAngle-Studio/admin/**
- Repository: https://github.com/jijialbor/MultiAngle-Studio

```
Website/
├─ RUN_PREVIEW.bat          ← double-click to preview on your PC
├─ README.md
└─ docs/                    ← THE WEBSITE (GitHub Pages serves this folder)
   ├─ index.html            HOME
   ├─ tutorial.html         TUTORIAL
   ├─ download.html         DOWNLOAD
   ├─ about.html            ABOUT
   ├─ pricing.html          PRICING (licences, FAQ, contact)
   ├─ admin/                Admin panel (edit everything without touching code)
   ├─ data/content.json     All text, features, plans, tutorials, releases
   └─ assets/               CSS, JS, logo, uploaded images
```

---

## 1. Turn on GitHub Pages (one time)

1. Open https://github.com/jijialbor/MultiAngle-Studio → **Settings → Pages**.
2. **Source:** Deploy from a branch. **Branch:** `main`, folder **`/docs`** → **Save**.
3. Wait 1–2 minutes. The site is then live at **https://jijialbor.github.io/MultiAngle-Studio/**

---

## 2. Edit the website (Admin panel)

Open **https://jijialbor.github.io/MultiAngle-Studio/admin/**

The first time, you need a **GitHub access token** (your private admin password):

1. GitHub → profile picture → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**
2. **Repository access:** Only select repositories → `MultiAngle-Studio`
3. **Permissions → Repository permissions → Contents: Read and write** (nothing else)
4. Copy the token and paste it into the Admin login.

Edit any tab, then press **Save & publish**. The live site updates in about 1–2 minutes.

**Security:** anyone can open the admin page, but nobody can change anything without your token. The token is kept only in your browser, never in the website files. If it leaks, delete it on GitHub and make a new one.

| Tab | What you can change |
|---|---|
| Dashboard | Setup checklist: what's still missing |
| General & images | Name, tagline, links, **contact email**, logo, **hero screenshot** |
| Home page | Hero text, highlights, **who it is for** (churches / sports), mission, licence call-to-action |
| Features | Feature list. Only "Published" features are shown |
| Tutorials | YouTube tutorial videos and topics |
| Download | Versions, what's new, requirements, install steps, the licence request button |
| About page | Story, why, problems, philosophy, future goals, developer section |
| Pricing | **Licence plans and prices**, what every licence includes, FAQ, contact text |

---

## 3. Releases and the installer

MultiAngle Studio is **licensed**, so the Download page does **not** give the installer away by default:
when a release has **no download link**, the page shows **REQUEST A LICENCE**, which takes visitors to the contact section of the Pricing page.
You then send the installer to customers yourself.

To add a new version: Admin → **Download** → **Add release** → version, date, size, what's new → **Save & publish**.

If you ever want a public download (for example a demo build): GitHub repo → **Releases → Draft a new release** → attach the installer → **Publish**, then paste the file's link into the release's *Download link*.
Do **not** put installers inside `docs/`: GitHub refuses files over 100 MB.

---

## 4. Preview on your PC (optional)

Double-click **`RUN_PREVIEW.bat`** (needs Python or Node.js). It opens:
- the website at http://localhost:8080/
- the Admin in **local test mode**: saving downloads a new `content.json` for you to put in `docs/data/`.

---

## Things to finish

- [ ] **Contact:** add a contact email and/or Facebook page in Admin → General. Until then the GET A QUOTE buttons only jump to the contact section, which says "Contact details will be posted here soon".
- [ ] **Prices:** plans show "Contact us for pricing" until you enter prices in Admin → Pricing.
- [ ] **Hero screenshot:** upload a real screenshot of MultiAngle Studio (Admin → General & images). Until then an illustrated multiview window is shown.
- [ ] **Tutorials:** no videos yet, so the page lists the planned topics. Add YouTube links in Admin → Tutorials.
- [ ] **Feature screenshots:** optional. Each feature can have one.
- [ ] Read the **About** and **Pricing** texts and adjust them in your own words.
