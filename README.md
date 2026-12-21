# GradAtlas · Germany MSc Explorer

An English-language Winter 2027/28 directory for international applicants with non-EU qualifications. The source is a React and TypeScript site built with Vite, Tailwind, Lucide, Recharts and Leaflet. No server or API key is needed.

## Use the website

For a local copy, open the separately supplied compiled HTML in a browser. In the project, the top-level index.html is source and needs Vite. Run npm ci and npm run dev with Node 24. Run npm run build for the standalone dist/index.html. Use npm run preview for a local production server.

The programme table supports combined filters, sorting, cards, selectable columns and CSV. Select any programme to see sources. Select a documented field in Requirements to inspect the evidence. Use the bookmark to shortlist, the checkbox to compare up to five, and Track application to save a checklist, stage, task, deadline and notes. The calendar exports upcoming application dates, exam registration dates and personal tasks as ICS with a seven-day alarm. It does not send email or create automatic calendar subscriptions. Review the admission time before submitting.

## Publish on GitHub Pages

1. Create an empty GitHub repository named germany-msc-explorer with main as its default branch. Use a public repository if appropriate. Never upload profile JSON, any backups or private documents.
2. Extract this ZIP. Put the project contents including the hidden .github directory at repository root. GitHub Desktop or Git can commit all the files together. The repository should show package.json and src at the top level.
3. In repository Settings → Pages → Build and deployment, choose GitHub Actions as the source.
4. Push to main. If the first workflow ran before Pages was enabled, rerun the initial push workflow after enabling Pages. The Actions tab shows the publish job and its URL. The usual address is https://YOUR-USERNAME.github.io/germany-msc-explorer/.
5. A workflow started manually also scans public pages. Inspect its review-report artifact. Scheduled jobs require an active repository with Actions enabled on its default branch.

An optional Git workflow from the extracted project folder follows. Replace YOUR-USERNAME first and use your usual GitHub sign-in.

```sh
git init -b main
git add .
git status
git commit -m "Add Winter 2027 admission explorer"
git remote add origin https://github.com/YOUR-USERNAME/germany-msc-explorer.git
git push -u origin main
```

[Official Pages configuration](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Privacy

There is no shared profile or cloud sync. Settings → Import JSON accepts a backup. A file named private-profile.json with an empty records object replaces only profile fields. Other imports replace the complete local dataset after confirmation. The optional profile is supplied separately. Export a backup before changing browsers, moving from a downloaded file to GitHub, clearing data or replacing a local copy. A browser may limit storage for file URLs. Use the hosted site for more predictable persistence.

Backups and CSV exports are plain text. Keep them offline. Anyone with access to this browser profile may be able to see the tracker. Sites on the same GitHub Pages origin can share local storage. Avoid credentials and sensitive documents. Map tiles load from OpenStreetMap when the map is opened. They require internet, and offline file previews may not show them. Official links open external sites.

## Semester intakes and application periods

Winter and summer are separate semester intakes. This catalogue targets Winter 2027/28. The target intake identifies the semester being researched. Intake status records whether the university has confirmed it for a programme.

Use `scope`, `start` and `end` for the applicable applicant group and its application period. A university may publish different dates for other applicants starting in the same semester. Record these in `otherApplicants` with the group in `value`, eligibility conditions in `note` and an optional `period` containing ISO `start` and `end` dates. These dates are shown separately and excluded from the main deadline, application status and calendar. For example, [Bonn](https://www.informatik.uni-bonn.de/en/studies/examination-office/deadlines-at-a-glance) lists a period restricted to applicants who qualify for EEA status.

## Editorial scope

The 21 December 2026 directory snapshot combines [DAAD International Programmes](https://www2.daad.de/deutschland/studienangebote/international-programmes/en/result/), the [national DAAD degree search](https://www.daad.de/en/studying-in-germany/universities/all-degree-programmes/) and university evidence. The international directory is the 2026/27 edition. Its unfiltered institution list contains 231 providers, including research institutes and organisations without a matching master’s degree here. The provider counts cover all subjects, levels and terms. The Universities page keeps all 231 names searchable and includes another 25 institutions from national listings or university research. A missing record means that a suitable course has yet to be documented.

The explorer has 375 partial programme records across 147 institutions in all 16 states. It covers 20 subject groups related to computing, including some interdisciplinary, German-taught, MA and MEng routes. Of 373 DAAD links, 275 point to international listings and 98 to the national directory. Fifty attach to existing records. The remaining two programmes have university evidence only. A further 188 university links remain in the research queue and may overlap these degrees.

Use [English tracks listing a CS route](https://hadi8763.github.io/germany-msc-explorer/#EnglishCS) to start with 125 records. The [Winter 2027/28 shortlist](https://hadi8763.github.io/germany-msc-explorer/#WinterCS) adds the Winter confirmed filter and yields 14 at the time of this snapshot. These filters check the published degree field, teaching language and intake. Verify all required modules, credit totals, grade thresholds, language certificates and deadlines for your own applicant group. Some English tracks also require German.

Across all programmes, 24 records pass Winter confirmed. Twenty-four records have a stated closing date, including one flagged conflict. An intake may be confirmed without a complete application period. The two sets differ. A DAAD semester pattern, a recurring calendar and a DAAD-only date are planning information. They cannot open the application status or add calendar events. When sources disagree, prioritise the university. For example, [Hof’s AI and Robotics programme](https://www.hof-university.com/studying-at-hof-university/our-degree-programs/artificial-intelligence-and-robotics-msc.html) specifies summer entry and is excluded here. The national winter list and applicant-specific checks are incomplete.

Each documented field has a source, section, value, note and status. Brief English paraphrases are used. Intake-specific dates and recurring schedules are separate. The name, city, state, subject grouping and map location are catalogue metadata. City markers are approximate. Admission dates represent published windows in German local time, not a live check that the form accepts entries. Missing start or end dates cannot produce an open badge. Some portals need JavaScript, registration, or selection of an intake. Check the term on the portal. A published university deadline does not replace an earlier VPD or document deadline.

A general MOI rule does not imply a specific ruling for Malaysia. The strict Malaysia and best-match filters intentionally return no results until the full criteria are documented. Manual review is required for recognition, course equivalence, exemptions, selection, bridging modules and nonstandard grading. The calculator uses the entered minimum pass grade. Estimate credits independently and allocate each module only once across independent minima. An IELTS result is only one possible route. A listed fee may be a standard processing charge or an estimate subject to waivers. The budget excludes costs without a numerical application fee.

## Update the catalogue

The site, audit and validator use `src/catalogue.mjs`. Maintain the international provider list and its name aliases in `data/institutions.json`, and city coordinates in `data/cities.json`. The provider totals are a cross-check for the unfiltered directory. Update the snapshot date and matching tests when taking a new snapshot.

For a DAAD record, use the detail-page identifier as `key` in `data/daad.json`. Keep the national directory’s leading w. Use `match` for an existing programme ID to preserve bookmarks and applications. New IDs take the form `daad-<key>`. Check other DAAD entries and campus variants for overlap. Keep the general pattern in `season`, recurring dates in `schedule`, and dates awaiting university confirmation in `listedWindow`. Mark `csEntry` only when CS is explicitly an entry route. Use `data/admissions.json` for additional sources and reviewed fields by DAAD key. Those fields take precedence over existing university evidence, which otherwise takes precedence over the directory.


1. Use data/research.json as a queue. Verify the programme and applicant category on the university's site. Check admission regulations, official language rules, the fee schedule and the correct portal.
2. Add URLs in data/sources.json under unique short IDs. Set checked to the date you actually read the source. For an inaccessible portal use explicit warnings or omit it. Never store temporary sign-in URLs.
3. Add or update data/programmes.json. Keep stable programme IDs for local records. Each field has value, source, section, status and note. Links have a source ID as the value. Use ISO dates for start and end only for announced winter 2027/28 dates. Put recurring schedules in usual. Leave missing values absent. Include a warning for conflicts. Only use a full verification flag after checking every relevant field, portal, applicant category and fee. Update the interface summary and date if changing the dataset scope.
4. Remove reviewed queue entries. Run npm run check and npm run build. Check the layout after updates. Commit only public sources and data. For a later intake, fork the dataset and update date guards, policy labels, storage key and tests. This release covers the Winter 2027/28 intake only.
5. Run node scripts/audit.mjs for missing details, current status and source age. Daily audit jobs write this to the GitHub summary. A full build also runs on the first day of each month.

## Monitoring and limitations

The weekly and manually triggered publish workflows run scripts/monitor.py. It respects robots rules, compares HTTP content and final destinations for the source registry, and creates report.json and snapshot.json as review artifacts. The monitor covers the original 139 references in data/sources.json. DAAD links, the additional manual evidence in data/admissions.json and the discovery queue require separate review. Previous catalogue values and potentially relevant new text are supplied for manual comparison. This is a change detector, not an automated verification of a new admission condition. Page redesigns, volatile content, geographic restrictions, bot protection and script-rendered portals may cause false flags or missing detections. No logins or transactions are tested. Initial digest coverage is 127 of 139 references. The other 12 are marked for manual reading. A university page can be readable in a normal browser but unavailable to the monitor.

Only review flags are added to the scheduled build. GitHub never edits published requirement values automatically. A normal push builds the committed data/monitor.json. To retain scan flags across code pushes, copy the report into the project and run node scripts/publish-flags.mjs before committing. To accept changed pages, review the official evidence and edit records first. With snapshot.json in the project, run python3 scripts/approve.py SOURCE_ID OTHER_ID to store only the checked hashes and final URLs. Remove resolved flags from data/monitor.json. Rebuild and commit. Do not commit raw report or snapshot files.

## Tests

npm run check performs TypeScript, consistency checks and Node tests. For the optional end-to-end suite install Python Playwright and Chromium, then run python tests/browser.py after building. CHROMIUM can specify a local executable. TEST_URL can point to a served repository subdirectory. Use a clean test browser context. Automated tests cover behaviour, not factual truth or admissions outcomes. Bundled font and dependency notices are under notices.
