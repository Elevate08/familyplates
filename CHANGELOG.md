# Changelog

All notable changes to FamilyPlates are documented in this file.

## [Unreleased]

## [v1.6.1] - 2026-12-22

A security and maintenance release: a patched Ruby, patched gems and a patched base image. Nothing changes in the kitchen.

### ⚠️ Upgrading from v1.6.0
* **No database migration.** Replace the image (and the worker container, if you run one) and the app boots on the same volume.

### 🔒 Security
* **Ruby 4.0.10** (CVE-2026-132825).
* **Gems flagged by bundler-audit are updated**, among them Rails 8.1.4.1, Rack 3.2.9, Puma 8.2.0, Nokogiri 1.19.7 and sqlite3 2.10.2. Other gems take their latest minor or patch release.
* **The image upgrades its operating-system packages when it is built.** Every Monday the latest release is rebuilt on a freshly patched base, so the image picks up OS fixes between releases under the same version tags.

### 🐛 Fixes
* **Hosted operator console:** the audit log's *Hide page views* checkbox works again. The Content Security Policy had been blocking it, so ticking it did nothing.

## [v1.6.0] - 2026-10-15

Hearth now reaches the layout of the mockups, not just the palette, and leftovers stop masquerading as the next meal to cook.

### ⚠️ Upgrading from v1.5.0
* **No database migration.** Replace the image (and the worker container, if you run one) and the app boots on the same volume.

### 🍳 Cooking
* **Leftovers are no longer offered as the next thing to cook.** Cook Now, the planner's Cooking now / Up next banner and Cook Now's list of upcoming meals skip leftover slots, which were cooked at their source meal. When a day holds only leftovers, Cook Now says so instead of opening Cook Mode on them. The planner still shows leftovers with their Leftover badge, and grocery lists are unchanged.

### 🎨 Design
* Deeper Hearth visual rebuild toward the mockups: cookbook meal rows and recipe cards, cream navigation, spacious family settings and groceries, and warm Cook Mode panels. Existing routes, member accents, shopping weekday chips and hosted pricing are preserved.

## [v1.5.0] - 2026-10-15

The kitchen wears the Hearth palette, and the day a household shops is a weekday.

### ⚠️ Upgrading from v1.4.0
* **No database migration.** Nothing is added or rewritten. Replace the image (and the worker container, if you run one) and the app boots on the same volume.
* **Households already set to shop weekly on Saturday stay on Saturday.** The stored shopping day is left alone until an organizer changes it. Every month still uses a day of the month.
* **Headings load Lora from Google Fonts.** The Content Security Policy allows `fonts.googleapis.com` (the stylesheet) and `fonts.gstatic.com` (the font files). With no outbound network, or if a proxy blocks those hosts, headings use Georgia. Cook Mode stays dark.

### 🛒 Shopping
* **A day you shop is a weekday.** Household & Meal Schedule asks which day of the week you shop (Monday–Sunday) instead of a calendar date. Every week, the grocery list runs from that weekday to the day before it next week. Every 2 weeks keeps that weekday every other week: the 14-day rhythm stays put when the weekday does not change, and slides by a few days when it does. Every month still uses a day of the month (1st–31st), and a 29th, 30th or 31st falls on the last day of a shorter month. Households already set to shop weekly on Saturday stay on Saturday.

### 🎨 Design
* **Hearth visual refresh.** Pages sit on warm oat instead of cool slate, cards are cream with thin warm borders, primary actions are terracotta and success states forest green. Headings use the Lora serif (from Google Fonts; Georgia when offline) over the existing sans. Each family member's accent colour still recolours buttons and highlights, and the default accent is now terracotta. Terracotta and Forest join the profile colour choices. Dark mode is a warm charcoal and still follows the theme toggle; Cook Mode stays dark. No features, routes, prices or behaviour changed.

## [v1.4.0] - 2026-10-15

Grocery lists follow how the household actually shops, and the hosted service bills $5 a month or $50 a year after a 14-day trial.

### ⚠️ Upgrading from v1.3.1
* **Back up the database first.** Migrations run on boot (`bin/docker-entrypoint` calls `rails db:prepare`). They add tables and columns — grocery ticks, the shopping schedule, billing consent, recipe imports — and do not rewrite the tables v1.3.0 already converted to UUIDs.
* **Recipe imports need the worker container.** Pasting a recipe link starts a job and shows a waiting page. The job runs in its own container, capped at 512 MB, so a hostile page cannot exhaust the web server's memory. Appliance installs must run the second container: the `worker` service in `docker-compose.yml`, or the extra `docker run` in the [getting started guide](docs/getting-started.md). Without it, imports stay queued and the waiting page reports that import is busy. The worker shares the web container's image, `familyplates_data` volume and settings; start or update both together. On the hosted service each destination has a `job` Kamal role (`bin/jobs`, 512 MB) and `SOLID_QUEUE_IN_PUMA` is removed.
* **Appliances behind a reverse proxy must set `TRUSTED_PROXIES`.** The app records a client's address from the last hop that is not loopback or listed there, instead of trusting a client-supplied `X-Forwarded-For`. Set `TRUSTED_PROXIES` to the proxy's single address as the app container sees it (comma-separated for more than one; ranges are refused at boot). Until you do, and only while forward-auth is on, the single addresses in `FORWARD_AUTH_TRUSTED_PROXIES` are trusted instead. Any other install behind a proxy has every client sharing the proxy's address for rate limits. The image keeps Puma on the container's loopback (`BINDING=127.0.0.1`); anything that connected to port 3000 inside the container must use port 80 (Thruster). Appliances with no reverse proxy, and the hosted edition, need no other change.
* **Forward-auth checks the reverse proxy's own address, and reads one identity header by default.** `FORWARD_AUTH_TRUSTED_PROXIES` must list the proxy's single address, not a client or LAN range. Range entries are ignored, with an `[auth] FORWARD_AUTH_TRUSTED_PROXIES ignored entries` warning at startup. The app reads `Remote-Email` and `Remote-Name` (what Authelia sends) and no user ID header unless `FORWARD_AUTH_USER_HEADERS` is set. **Upgrading Authelia: set `FORWARD_AUTH_USER_HEADERS=Remote-User`. Upgrading oauth2-proxy: set `FORWARD_AUTH_EMAIL_HEADERS=X-Forwarded-Email` and `FORWARD_AUTH_USER_HEADERS=X-Forwarded-User`.** If you do not set the user ID header, each person gets a second forward-auth sign-in identity, keyed by their email, the first time they sign in. That is the same account. See [Getting started](docs/getting-started.md).
* **Sign in with Apple is removed.** Leftover `AUTH_APPLE_ENABLED` / `APPLE_*` settings are ignored, and existing Apple identity rows are kept. Google sign-in, and OIDC on the hosted service, now require the provider to report the email as verified; an appliance's own OIDC provider may leave that claim out, but not set it to false.
* **OIDC needs `OIDC_ISSUER`.** Every ID token's signature, issuer and nonce are checked. A provider without a discovery document also needs `OIDC_JWKS_URL`.
* **Grocery ticks saved only in the browser are not carried over.** From this version the household's ticks live in the database. A list you ticked before upgrading starts unticked.
* **Existing households shop weekly on Saturday** until an organizer changes the shopping schedule under Household & Meal Schedule.

### 🚀 Highlights
* **Grocery list for any shopping period.** The Groceries tab is no longer fixed to the current week. Pick This week, Next week, From today, This month or Next month, step with the previous and next arrows (a whole month when the list covers one calendar month), or enter your own dates, up to 42 days. The planner's week and month views each link to the grocery list for the period they show. A period you have opened works offline.
* **Household shopping schedule.** Organizers choose how often the household shops (every week, every 2 weeks, every month) and which day. The Groceries tab opens on the current shopping period and keeps it until the next shopping day. This shop and Next shop replace the week chips, From today runs to the end of the shopping period, and the arrows step by shopping period.
* **Grocery ticks are shared across the household's devices.** Tick an item on one phone and it shows ticked on every other device that opens the same list. Only organizers can tick items or Reset; other members see the ticks read-only. Reset clears the list for everyone. A tick made offline is sent when the device is back online, and the later change wins if two people change the same item.
* **Hosted pricing is a 14-day trial, then $5/month or $50/year.** Subscribing asks the billing owner to agree to the renewal terms for that price before Checkout. The appliance stays free.

### 🐛 Correctness
* **A recipe planned on several days was counted once on the grocery list.** Every cooked meal now adds its ingredients. Leftover meals still add nothing.
* A date parameter longer than 128 characters on the grocery list or the planner no longer causes a server error.
* The old `/grocery_list/<plan number>` address opens the grocery list for that plan's week.

### 🔐 Security
* **Active Storage direct uploads and disk uploads are refused.** The direct-upload endpoint had no sign-in check, so an anonymous client could fill the disk or host files on the domain. Recipe images still upload through the recipe form.
* Forward-auth no longer trusts a client-supplied address or the first identity header it finds. See the upgrade notes above.

### 🧹 Dependencies
* Rails 8.1.4, solid_cable 4.1.0, thruster 0.1.27, image_processing 2.2, and selenium-webdriver 4.50.

## [v1.3.1] - 2026-10-11

Fixes the upgrade from v1.2.0, which crash-looped the appliance image on boot. Fresh installs of v1.3.0 were not affected.

### 🐛 Correctness
* **Upgrading an existing v1.2.0 appliance to v1.3.0 failed on every boot.** `rails db:prepare` stopped at the `pay` billing migrations with `uninitialized constant CreatePayTables::Pay`, because they named the `pay` gem, which only the hosted edition bundles. The container exited and restarted forever. The three migrations no longer depend on the gem and create the same tables and columns as before. Start v1.3.1 on the same volume: it carries on from where v1.3.0 stopped, and an upgrade straight from v1.2.0 works too.

### 🧪 Testing & CI
* CI now upgrades a v1.2.0 database to the current schema under both editions' bundles, with data in it, and fails unless the result is exactly `db/schema.rb`. Until now the suite only ever loaded the schema, so no migration ran in CI.

## [v1.3.0] - 2026-10-11

FamilyPlates now comes in two editions from one codebase, the way Fizzy does: the free self-hosted **appliance**, and a **hosted service** with Stripe billing and a private operator console. The hosted service's code lives in a `saas/` engine that appliance builds don't contain. Sign-in, sessions and device pairing were rebuilt for multiple households, and every route is now tested against every kind of visitor.

### ⚠️ Upgrading from v1.2.0
* **Back up the database first.** Household and family-member IDs move from integers to UUIDs, along with the seven foreign keys that point at them. The migration keeps every relationship and has a tested rollback, but it rewrites core tables.
* **Existing sessions keep working.** Session tokens are hashed in place, so nobody is signed out. Rolling back that migration clears sessions, because the hashes can't be reversed.
* **Google Calendar direct sync is gone.** Use the calendar subscription feeds instead. The migration drops the stored service-account settings.
* **Hosted mode refuses to boot without `APP_HOST` and `SMTP_ADDRESS`.** It also forces HTTPS by default: set `FORCE_SSL` to override, or `ASSUME_SSL` behind a TLS-terminating proxy. Appliance mode is unchanged.
* **Signing in is opt-in on an appliance.** `REQUIRE_LOGIN` can only be turned on once at least one admin profile has a linked account with a password.
* **The published image is the appliance, and it refuses hosted mode.** `FAMILYPLATES_MODE=hosted` needs the hosted edition, built with `--build-arg EDITION=hosted`. An appliance image started in hosted mode stops at once with `HostedEditionMissingError`, before it asks for any deployment settings.
* **Profile transfer links made before the upgrade stop working.** Links are now tied to the profile's owner when issued, so ask for a new link.
* **Recipe links must be `http` or `https`.** A recipe whose source or image link uses another scheme, such as `data:`, has to have that link fixed before it can be saved again. The URL importer only fetches from ports 80, 443, 8080 and 8443.
* **Hosted production ignores Stripe test-mode webhooks.** Set `STRIPE_WEBHOOK_RECEIVE_TEST_EVENTS=true`, or the same key in credentials, to accept them.

### 📄 License
* **FamilyPlates is now under the [O'Saasy License](LICENSE.md).** It's MIT plus one condition: you may not offer FamilyPlates to others as a competing hosted service. Self-hosting, modifying and sharing it stay free. Earlier releases were labelled MIT.

### 🚀 Highlights
* **Two editions** ([docs/editions.md](docs/editions.md)). Billing, the operator console, public sign-up, support conversations and deletion requests move into a `saas/` Rails engine, loaded only by `Gemfile.saas` when `FAMILYPLATES_MODE=hosted`. The appliance bundle has no Pay or Stripe and no hosted routes. The appliance image doesn't even contain `saas/`, and its Content Security Policy doesn't allow Stripe.
* **Hosted multi-household mode** (`FAMILYPLATES_MODE=hosted`): public sign-up, per-household onboarding, and tenant isolation for every record.
* **Subscriptions and billing through Stripe** (via Pay): a 14-day free trial, $5/month or $50/year, a 7-day grace period on a failed payment, a Stripe billing portal, and access that lasts to the end of a cancelled period.
* **Operator console** at `/platform_admin`, behind its own password, TOTP and rate limit. It has a household health view, household activity, support conversations, reversible suspension, export and deletion requests, promotion programs, guarded bulk operations and a filterable audit log.
* **Calendar subscriptions** (`.ics`/`webcal`) with one-tap setup for Apple, Google and Outlook.
* **Cook Mode:** a distraction-free, step-by-step kitchen screen with countdown timers, an ingredient drawer and a screen wake lock. `/cook` opens whichever meal is due by the household's own serving times.

### 👥 Accounts, sign-in & devices
* Accounts are separate from household profiles, so one person can belong to several households and switch between them from the profile menu.
* Appliances sign in with a password; hosted sign-in uses single-use 6-character email codes. Both give the same response for known and unknown emails, and both are rate-limited.
* Passkeys (WebAuthn), plus sign-in with Google, Apple, generic OIDC, or a trusted forward-auth proxy.
* Kiosk device pairing (RFC 8628) with restricted kiosk sessions, a connected-devices list, and revoking one device or all of them.
* Browser sessions slide: 30 days idle, 90 days at most. Join codes can be reset, and profiles can be handed to another device through a 4-hour signed link with a QR code.
* Changing an admin's preferences asks for their PIN.

### 💳 Billing & operator console
* **Operators can cancel a subscription** (at period end or immediately), **refund a charge** (in full or part) and **comp free months** from a household's page. Comping moves the next Stripe charge back, so annual plans work too; for a household that isn't paying, it extends the free trial. Each action needs a reason for the audit log, and only `owner` and `billing` operators can take them.
* **An operator-assigned promotion is now applied at Stripe Checkout.** Before, assigning one only changed the household record, and the promotion-code ID never reached Stripe.
* **Promotion redemption counts come from Stripe** and refresh on every new subscription, including codes typed at Checkout. A program that has reached its limit stops being applied.
* Operator roles are enforced for billing: `support` and `privacy` operators can see billing but not change it.
* Coming back from Checkout activates the kitchen immediately, without waiting for the webhook.
* The operator sees every charge state: paid, pending, uncaptured, failed, refunded, partially refunded and disputed.

### 🍳 Recipes, pantry & planning
* Leftovers have a capacity and a shelf life. A cooked meal feeds later slots until it runs out or goes past its date, and clearing a slot cleans up the leftovers that came from it.
* Pantry staples can be flagged as running low from the pantry or from a recipe. They then join the grocery list, and ticking them off marks them restocked.
* Recipes and meal plans are numbered per household.
* The recipe URL importer handles JSON-LD, microdata and failed fetches more reliably.
* **Recipes import from sites behind Cloudflare's bot challenge**, such as The Mediterranean Dish, and from Allrecipes, Serious Eats and Simply Recipes, which answer the importer with a 402. When a site turns the importer away, it tries once more as itself, with an honest FamilyPlates user agent. Both requests go through the same outbound URL checks, and stray punctuation in ingredient notes like "onion, (sliced)" is tidied up.
* The planner has a date-range picker with a calendar popover, and dates follow the household's time zone.
* Recipe images from CDNs that block hotlinking now load, and a placeholder shows when one fails.

### 🔐 Security
* A meal slot accepted any household's recipe ID, so one household could read another's recipe. Fixed, along with the other cross-tenant and sign-up gaps a new route-by-role authorization table found.
* Nobody signed in now means no household at all. Before, anonymous requests resolved to the installation's household, which hid missing scope checks.
* Session tokens are stored as SHA-256 hashes, and a device-pairing code can't be reused.
* Sign-in codes stay out of the log at debug level, and PINs and passkey credentials are filtered from request logs.
* Operator sign-in shares the household sign-in's rate limit.
* A blank organizer PIN at sign-up is no longer stored as `1234`. Uploaded recipe images must be images under 8 MB, `%` in a search is no longer a wildcard, and calendar feeds can't be cached publicly.
* **When login is required, a profile cookie on its own no longer opens the app.** Before, an organizer profile chosen earlier kept working without an account session.
* **Signing into a different account drops the previous profile.** Before, the second account kept the first one's organizer profile without its PIN.
* **A claimed transfer link can't be used again.** Before, a second account could replay it within its 4 hours and take the profile from its new owner.
* **Only `owner` and `billing` operators can extend trials or assign promotions in bulk, or create and edit promotion programs.** Bulk trial extensions are capped at 90 days.
* **Stripe webhooks are processed once.** A repeated `invoice.payment_failed` no longer emails the organizer again, and `customer.deleted` ends access only after Stripe confirms the customer is gone.
* **The Checkout return page syncs only the household's own session.** Before, it synced any session ID in the URL.
* **Production no longer grants a free subscription when no Stripe key is set.** Subscribe now says billing isn't available.
* **Hosted sign-up is rate-limited** by email, by IP and by verification guesses, and household and organizer names have a length limit. A used code clears that email's other codes.
* **An operator's authenticator code works once.** A captured code can't open a second operator session.
* **Recipe source and image links must be `http` or `https`**, both when saved and when shown, and imported images drop `data:` and `javascript:` links. Uploaded images need a JPEG, PNG, GIF or WebP file extension.
* **The URL importer refuses more internal addresses:** IPv4-compatible IPv6, 6to4, site-local and other reserved ranges, and ports other than 80, 443, 8080 and 8443.

### 🐛 Correctness
* **The Docker image hadn't built since passkeys arrived.** The `webauthn` gem needs OpenSSL headers, which the image's build stage didn't install. Both editions build again, and CI now builds them on every change.
* **Production didn't boot at all.** A deploy check that runs only in production used `FamilyPlates` before Rails could load it, so every production start raised `NameError`. A new test boots production for real.
* **Operator bulk operations didn't work in a browser.** Turbo discarded the preview page, so **Preview** did nothing.
* A bad `?week=` or `?month=` parameter no longer causes a server error.
* A calendar feed no longer drops a meal whose custom title happens to be "No Meal Planned".
* 27 tests failed on Mondays and Tuesdays, when fixture slots collided with the day's slots.

### ♿ Accessibility
* Every page is checked with axe for every kind of visitor. Named the icon-only buttons, colour swatches, grocery checkboxes, ingredient fields and operator form fields, and declared the page language on the cook and print layouts.

### 🧪 Testing & CI
* CI tests both editions and builds both images. It checks that the appliance image has no hosted code and refuses hosted mode, and that the hosted image boots. It also audits the hosted lockfile and checks that the hosted deploy config resolves.
* A Playwright suite visits every GET route as every kind of visitor. It checks for server and JavaScript errors, broken assets, horizontal scroll on a phone, and accessibility, and it compares screenshots in light, dark and mobile. It runs in a pinned container, sharded across three CI runners.
* Signed Stripe webhook tests cover every charge and subscription state, plus Checkout completion, new subscriptions, failed-payment emails and invoice updates.
* Real Stripe sandbox tests pay through Checkout, comp and cancel that subscription from the console, and confirm an assigned promotion is applied. They only run with a test key, and the suite refuses to start with a live key.
* Every Fizzy acceptance criterion is linked to the tests that prove it, and CI fails when a criterion has no test.
* CI actions are pinned to commit SHAs and don't get credentials they don't need.

### 📚 Documentation
* New guide: [Editions](docs/editions.md), on how the appliance and the hosted service differ. The GitHub wiki is now published from `docs/` on every change to `master`, leaving out the planning notes in `docs/ideas/`. A pull request that changes the docs runs the same sync without publishing, so a broken link fails the PR.
* The self-hosting guide no longer suggests running the published image in hosted mode.

### 🧹 Removed
* The `hosted:simulate_customers` and `scale:validate` development rake tasks. Their results are recorded in `docs/ideas/household-identity-and-tenancy.md`.
* Dead code: an orphaned landing view, the sample `hello` controller, and unused model methods.
* The stock Kamal scaffold `config/deploy.yml`. Kamal is for the hosted service only; a first draft of its deploy config is in `saas/config/deploy.yml`, not yet used for a real deploy.

## [v1.2.0] - 2026-09-02

A security, correctness and performance release. Three independent reviews of the
v1.1.0 tree were reconciled into one plan; every finding was verified against the
code before it was acted on, and each fix was confirmed failing against the
pre-fix version first.

### 🔐 Security
* **Refuse to boot on a guessable `SECRET_KEY_BASE`.** The published default let anyone forge a signed session cookie and take over an install without credentials.
* **PINs are stored as bcrypt digests** (`has_secure_password :pin`), not plaintext, and compared with `secure_compare`. Two migrations add the digest and drop the plaintext column.
* **Google service-account JSON is encrypted at rest** via Active Record Encryption.
* **Rate-limited PIN attempts** by IP and by profile, so a 4-digit PIN cannot be walked through.
* **Closed five stored-XSS sinks**, including a `raw()` helper that rendered a user-typed pantry icon straight into the page.
* **SSRF egress filtering on recipe import.** Requests are checked by *resolved* address and pinned to it, so a public hostname cannot redirect into private space or the cloud metadata service.
* **The onboarding wizard is no longer reachable without a session** once a household exists. It was exempted by controller path, which left the roster, recipe and pantry steps open.
* Session cookies are marked `secure` over TLS, and the CSP nonce is stable across a Turbo navigation.

### 🐛 Correctness
* Moving a meal slot happens in one transaction; a failed move no longer destroys the original.
* A renamed ingredient re-syncs its old aisle mapping instead of stranding it.
* Starter recipe images render again, with the utensils placeholder behind them.
* Ingredient rows added in quick succession keep their own names — the row index was time-based and could collide inside a millisecond.
* Panels focus their input directly instead of from a timer, so a deferred callback can no longer pull the caret out of the field you are typing in. The bulk tag modal focused a hidden field and had never placed the caret at all.
* Emoji pantry icons take the size their caller asks for, matching the drawn icons beside them.

### ⚡ Performance
* Saving a 15-ingredient recipe: **211 queries → 91**.
* Grocery auto-fulfilment: **37 queries → 14**, batched and scoped.
* A 20-ingredient edit page: **455KB → 235KB**, emitting the ingredient catalogue once.

### ♿ Accessibility & UI
* Pinch-zoom restored (`maximum-scale` and `user-scalable=no` removed, WCAG 1.4.4).
* Every form field carries a label that points at it; scrollable menus stay out of the tab order.
* Dropdowns are keyboard-navigable and close when focus leaves them.
* Native controls stay native, themed to match the app rather than replaced.

### 🧪 Testing
* **319 unit and integration tests, plus 33 system tests** in a new headless-browser harness (up from 244 at v1.1.0), covering flows that had only ever been checked by hand.
* Every Stimulus controller is asserted to actually register — a dead controller shipped in v1.1.0 because request tests render HTML but never run it.
* The app version is now visible on the admin dashboard, and a test fails if the `VERSION` file, this changelog and the constant drift apart.

---

## [v1.1.0] - 2026-08-30

### 🚀 Highlights
* **Profile-Only Authentication Model:** Eliminated master email/password logins in favor of 1-tap family cook profile switching with 4-digit PIN verification for Organizers.
* **4-Step Onboarding Wizard:** Interactive first-boot setup covering household branding, family roster & PINs, starter recipe vault, and On-Hand pantry baseline.
* **Structured Ingredients & Weighted Aisle Learning:** 4-field ingredient form with live measurement units, global ingredient autocomplete, and dynamic aisle prediction trained on household recipes.
* **On-Hand Pantry Shield:** Replaced "Staple" terminology with "On Hand", added interactive shield toggle buttons (`shield-check` / `shield-outline`), and a floating searchable icon picker dropdown.
* **Role-Based Access Control:** Restricted meal planning slot mutations, recipe editing/creation/deletion, URL imports, and grocery list check-off to Organizer (Admin) accounts, while providing kids/members with a clean read-only view and craving requests.
* **Plaintext Markdown Grocery Export:** Instant copy of shopping lists formatted with `- [x]` (on hand / purchased) and `- [ ]` (required) markdown checkboxes.
* **Docker-First Deployment & GitHub Wiki:** Added production `docker-compose.yml` for 1-command startup and synchronized complete documentation to the GitHub Wiki.

### 👥 Authentication & Administration
* Removed legacy `User` and `Session` password tables; authentication is now purely profile-driven.
* Added Organizer 4-digit PIN verification modal on profile switch.
* Created dedicated `/admin/calendar/edit` page for Google Calendar Direct Sync credentials, live connectivity tester, and 1-click week sync.
* Built User Preferences portal (`/preferences`) for avatars, accent colors, and PIN management.

### 🍳 Recipes & Pantry
* Upgraded recipe tag picker with live search, badge pills, and instant custom tag creation.
* Enforced uniform image heights and `object-cover` scaling across recipe cards.
* Converted pantry category selector to peer-checked radio inputs for instant CSS active state switching.
* Built searchable floating dropdown icon picker supporting custom SVGs and emojis.

### 🛒 Grocery & Meal Planning
* Non-admin family members see a read-only grocery checklist and cannot uncheck or reset items.
* "Copy Plain Text" outputs organized aisle sections with `- [x]` / `- [ ]` checkboxes.
* Mobile-optimized meal planner header with quick print button for 1-page fridge schedules.

---

## [v1.0.2] - 2026-08-28
* Auto-refresh leftover buttons via Turbo Streams.
* Enhanced dark mode support in monthly planner and print preview.

## [v1.0.1] - 2026-08-26
* Dependency security updates (`image_processing` 2.0.3, `ruby-vips`).
* CI workflow updates and RuboCop linting rules.

## [v1.0.0] - 2026-08-25
* Initial public release: Full family meal planner with leftovers, PWA support, Google Calendar background sync, and dark mode.
