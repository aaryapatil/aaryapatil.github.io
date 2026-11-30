Unzip this over the root of your aaryapatil.github.io clone (paths match the repo).

NEW files:      _layouts/home.html, assets/css/cosmos.css, assets/js/cosmos.js, _sass/_cosmos.scss
CHANGED files:  _pages/about.md (front matter only: layout: home, role, role_note; body text unchanged)
                _includes/head/custom.html (adds Google Fonts links)
                _sass/_variables.scss (dark colours + fonts)
                assets/css/main.scss (adds @import "cosmos";)

If you edited any of the four CHANGED files since November 30, merge by hand instead of overwriting.
Then: git checkout -b cosmos-redesign && git add -A && git commit -m "Redesign homepage" && git push -u origin cosmos-redesign
Preview the branch before merging into master.
