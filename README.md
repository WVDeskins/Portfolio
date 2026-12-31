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

Vercel also builds a preview of every pull request. Previews show sample content unless you tick **Preview** as well as Production for `NOTION_TOKEN` and `NOTION_DATABASE_ID`.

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
| **Industry**, **Role** | Shown under the title on the project page, after the company |
| **My role** | Opens from the job title on the project page. Each line is a paragraph. Leave it empty for a plain title. |
| **Team**, **Team size** | Shown under *My role*. Put each person or group on its own line. |
| **Cover** | Card and page image |
| **Cover background** | Optional hex color behind the cover, like `#dce2e8` |
| **Cover shadow** | Soft drop shadow, for covers with transparent edges like a device mockup |
| **Summary** | Alt text describing the cover, for screen readers |

**Writing a case study** (the page body):
- **Intro:** the paragraphs at the top, before any columns, show under the title.
- **Sections:** each section is a set of two **columns**. In the left column put a **Heading**, the paragraphs, and optionally a **callout** for the result, which shows as a grey box with its emoji. In the right column put the image (or two). The site shows text on the left and a 509px image on the right.
- To swap a grey placeholder, click it in Notion, then **Replace** and upload your screenshot. Export at 1018px wide for sharp images.
- **Videos** go in the right column too: type `/video` and upload an MP4. They play muted on a loop. See *Local videos* below for faster loading.
- An image or video on its own line, below the first section, fills the 1000px page width. Export at 2000px wide or more.
- **Divider** (`---`): adds space, 50px above and 50px below. No line shows on the site. Without one, sections sit 75px apart.
- Text, lists and quotes outside columns show in a 683px column.

About, work history, email and Linkedin live in `lib/site.ts`. The resume is `public/WillDeskins-Resume.pdf`: replace that file, keeping its name, to update the download.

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

## Local covers

`lib/site.ts` → `covers` maps a project slug to an image in `public/covers/`. A cover listed
there is used instead of the Notion Cover (Wegmans and ServiceLink today).
Delete a line to go back to the image uploaded in Notion.
Covers show at 916 × 567; `coverKeep` names the edge to keep when a cover is taller than that. Cards with Status "Coming soon"
show their cover faded with a lock and "Coming soon", and don't link anywhere.

## Local videos

Videos in `public/videos/` load faster than ones served from Notion. Each needs three files: `name.webm`,
`name.mp4` and `name-poster.jpg`, at 1018 × 866. Add `name` with a short description to `videos` in
`lib/site.ts`, then upload `name.mp4` to a video block in Notion. The site matches them by file name.
