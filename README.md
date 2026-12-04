# shaomei.info

A one-page academic website built with [Jekyll](https://jekyllrb.com/).
All content lives in plain-text files; you never need to edit HTML.

## Where things are

| To change…                         | Edit this file                 |
|------------------------------------|--------------------------------|
| Intro / bio text                   | `index.md` (Markdown)          |
| Headline, links, photo, CV, email  | `_config.yml`                  |
| Research themes                    | `_data/themes.yml`             |
| Publications                       | `_data/publications.yml`       |
| Talks                              | `_data/talks.yml`              |
| Press                              | `_data/press.yml`              |
| PDFs, slides, CV                   | drop them into `pdfs/`         |
| Photo                              | drop it into `images/`, then set `photo:` in `_config.yml` |

Each data file starts with a copy-and-paste template. Order inside the files
doesn't matter: the site sorts papers by year and talks/press by date.

### Add a paper

```yaml
- title: "Paper title"
  authors: "First Author, Shaomei Wu, Third Author"
  venue: "CHI 2027"
  venue_full: "ACM Conference on Human Factors in Computing Systems"
  year: 2027
  theme: speech            # speech, data, ai, access or social
  award: "Best Paper"      # optional
  url: "https://doi.org/10.1145/..."
  doi: "10.1145/..."       # optional
  links:
    DOI: "https://doi.org/10.1145/..."
    Preprint: "chi27_preprint.pdf"   # a file in pdfs/
  bibtex: |                # optional — paste from Google Scholar (Cite → BibTeX)
    @inproceedings{...}
```

Without a `bibtex:` block, the BibTeX button builds an entry from the fields.

### Add a talk

```yaml
- title: "Talk title"
  event: "Host or conference"
  place: "Online"
  type: "Invited talk"
  date: 2027-01-31
  links:
    Slides: "my_slides.pdf"
```

### YAML tips
- Indentation matters: use spaces (never tabs), aligned like the entries around it.
- Put titles in "double quotes" (needed whenever a title contains a colon).
- Dates are `YYYY-MM-DD`.

## Versions (what keeps the site building in the future)

The site is built the same way on your computer and on GitHub:

| File                           | What it fixes                                   |
|--------------------------------|-------------------------------------------------|
| `.ruby-version`                | Ruby version (currently 3.4.13)                 |
| `Gemfile`                      | Jekyll 4.4.x                                    |
| `Gemfile.lock`                 | exact versions of every gem (commit this file!) |
| `.github/workflows/pages.yml`  | GitHub builds with the versions above, then publishes |

Nothing changes until you decide to upgrade. To upgrade later:
edit `.ruby-version` → `bundle update` → preview locally → commit and push.

## Preview on your computer

One-time setup on a Mac (uses `rbenv`, which reads `.ruby-version` automatically):

```bash
brew install rbenv
rbenv init                      # follow the one line it prints, then open a new terminal
cd /path/to/shaomei-site
rbenv install                   # installs the Ruby version named in .ruby-version
ruby -v                         # should say 3.4.13
gem install bundler
bundle install                  # creates Gemfile.lock the first time
bundle lock --add-platform x86_64-linux   # lets GitHub's Linux builders use the same lock file
```

Then, any time:

```bash
bundle exec jekyll serve --livereload
# open http://localhost:4000
```

## Publishing on GitHub Pages

1. Create a GitHub repository and push this folder, **including `Gemfile.lock`**, the
   `.github/` folder and your `pdfs/` files.
2. In the repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. The **Actions** tab shows each build; a green check means the site is live.
4. Under **Settings → Pages → Custom domain**, enter `www.shaomei.info`, then point your
   domain's DNS at GitHub Pages (a `CNAME` record for `www` → `<your-username>.github.io`).
   Tick **Enforce HTTPS** once it's available.

After that, every push to `main` (including edits made on github.com with the pencil icon)
rebuilds and republishes the site in a minute or two. If a build fails, the Actions tab
shows the error — usually a YAML typo with the file name and line number.

Old addresses like `/pages/publications.html` and `/pages/speaking.html` redirect to the matching section.
