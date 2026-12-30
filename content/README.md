# Your website's content

Everything on the site comes from this folder. You never need to touch the code.

| To change | Do this |
| --- | --- |
| Any text, projects, skills, experience | Edit `portfolio.xlsx` |
| A project's photos | Add or remove files in `images/<photo folder>/` |
| Your photo on the About page | Replace `images/profile.jpg` |
| The short text beside your photo | Edit the **Blurb** row in the **Profile** tab |
| Add a résumé button | Add `resume.pdf` next to the spreadsheet |

## Editing on GitHub

1. Open `portfolio.xlsx` on GitHub and press the download button.
2. Edit it in Excel, Numbers or Google Sheets. Keep the tab names and the first row of each tab. If you use Google Sheets or Numbers, export it back as `.xlsx`.
3. In this folder choose **Add file → Upload files**, drop in `portfolio.xlsx` (same name, so it replaces the old one) and press **Commit changes**.

The site rebuilds by itself after each commit.

## Adding a project

1. Add a row in the **Projects** tab and type a short **Photo folder** name, such as `line-follower`.
2. On GitHub, open `images`, choose **Add file → Upload files**, and drag in a folder with that name containing your photos.
3. Upload the edited spreadsheet as above.

## Photos

- Use JPG, PNG or WebP. iPhone `.heic` photos don't show in browsers, so export them as JPG.
- Resize very large photos to about 2000 pixels wide so pages load quickly.
- Photos are sorted by file name. The first one is the cover, so name them `1-...`, `2-...`.
- The file name becomes the caption: `2-wiring-loom.jpg` shows "Wiring loom".
