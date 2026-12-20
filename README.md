# willdeskins.com

A Next.js site that uses a Notion database as its CMS, hosted on Vercel.

- **Home page**: your name, About / Contact / Linkedin, the company list with scroll ticks, and a card for every project.
- **Project pages** (`/camera-control` and so on): built from each project's Notion page.
- **Changes in Notion** show up on the site within 5 minutes, or right away if you open the publish link (step 6).

---

## Setup (about 15 minutes)

### 1. Add your cover images in Notion
Open **Portfolio CMS → Projects** in Notion. For each published project, drag its cover image into the **Cover** cell.
Best size is about 2400 × 1480 px (the card shape is 598:370).

### 2. Create a Notion integration
1. Go to <https://www.notion.so/profile/integrations> and click **New integration**.
2. Name it "willdeskins.com", choose your workspace, set the type to **Internal**, and save.
3. Under **Capabilities**, *Read content* is all it needs.
4. Copy the **Internal Integration Secret**. This is your `NOTION_TOKEN`.

### 3. Give the integration access to the Projects database
In Notion, open the **Portfolio CMS** page, click **•••** (top right), choose **Connections**, and add "willdeskins.com".
Without this step the site can't see the database.

### 4. Put the code on GitHub
1. Create a new **private** repository at <https://github.com/new>, called `willdeskins-site`.
2. Upload this folder. Either drag the files into GitHub's "uploading an existing file" page, or run:
   ```bash
   cd willdeskins-site
   git init && git add . && git commit -m "First version"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/willdeskins-site.git
   git push -u origin main
   ```

### 5. Deploy on Vercel
1. Go to <https://vercel.com/new>, sign in with GitHub, and import `willdeskins-site`.
2. Before clicking Deploy, open **Environment Variables** and add:

   | Name | Value |
   |---|---|
   | `NOTION_TOKEN` | the secret from step 2 |
   | `NOTION_DATABASE_ID` | `43c3a2dc2ac18128af53fd14a95af96e` |
   | `REVALIDATE_SECRET` | any long random word you make up |

3. Click **Deploy**. You'll get a `*.vercel.app` address to check everything.

### 6. Publish changes instantly (optional)
The site re-checks Notion every 5 minutes on its own. To publish right away, open:

```
https://willdeskins.com/api/revalidate?secret=YOUR_REVALIDATE_SECRET
```

Bookmark it. On a paid Notion plan you can also add a database automation, "When Status is set to Published → Send webhook", pointing at that URL.

### 7. Connect willdeskins.com
In Vercel go to **Project → Settings → Domains**, add `willdeskins.com`, and follow the DNS steps it shows for wherever you bought the domain.

---

## Working in Notion

| Field | What it does |
|---|---|
| **Title** | Card and page title |
| **Company** | Groups cards in the left nav. Companies appear in the order of their first card. |
| **Status** | *Published* = live. *Coming soon* = empty card for that company. *Draft* = hidden. |
| **Order** | Card order, from lowest to highest |
| **Slug** | Page address, like `camera-control` → willdeskins.com/camera-control |
| **Role**, **Year** | Shown under the title on the project page |
| **Cover** | Card and page image |
| **Cover background** | Optional hex color behind the cover, like `#dce2e8` |
| **Cover shadow** | Soft drop shadow, for covers with transparent edges like a device mockup |
| **Summary** | Alt text describing the cover, for screen readers |

**Writing a case study** (the page body):
- **Heading** = section title (Overview, The problem…)
- **Text**, **bulleted / numbered lists**, **quotes**, **callouts**, **dividers** and **toggles** all work.
- An **image** on its own line shows in a grey frame across the full width.
- Put **two or three images in columns** (drag one beside another) to show them side by side.

About, email and Linkedin live in `lib/site.ts`.

## Working on the code

```bash
npm install
npm run preview   # sample data, no Notion needed → http://localhost:3000
npm run dev       # live Notion data (needs a .env.local, copy .env.example)
```

| File | What's in it |
|---|---|
| `app/page.tsx` | Home page |
| `app/[slug]/page.tsx` | Project page |
| `app/globals.css` | All styling |
| `components/CompanyNav.tsx` | Company list, scroll ticks, dragging |
| `components/Header.tsx` | Logo, name, links, About and Contact modals |
| `components/Blocks.tsx` | Turns Notion content into the case study layout |
| `lib/notion.ts` | Reads the Notion database |
| `app/api/img/…` | Serves Notion images (Notion's own links expire after an hour) |
| `app/api/revalidate` | The instant-publish link |
