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
