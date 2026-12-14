# SK-Law

## Localized homepages

Edit the Georgian source at `geo/index.html` and the translations at
`geo/assets/js/translations.js`, then run `node scripts/build-localized-pages.cjs`.
The script updates the Georgian homepage at `/`, English at `/eng/`, Russian at
`/rus/`, and the Georgian preview at `/geo/`. Keep the copy markers in the
Georgian source so the build can apply the translated text. Deploy from the
repository root so the three language URLs, shared assets, form handler,
`robots.txt` and `sitemap.xml` are served together.

## News and admin

- Requires PHP 8+ with PDO MySQL, HTTPS, and a MySQL or MariaDB database.
- Create a database and a database user, then import
  `scripts/news-schema.sql` through phpMyAdmin. Grant the runtime user SELECT,
  INSERT, UPDATE, and DELETE on this database.
- Copy `scripts/news-config.example.php` to `sklaw-news-config.php` **one
  directory above the site document root**. Fill in the database credentials
  and administrator username. Set `admin_password_hash` to a PHP
  `password_hash` result. To generate it from a terminal without putting the
  password on the command line, run
  `php -r 'echo password_hash(rtrim(fgets(STDIN), "\r\n"), PASSWORD_DEFAULT), PHP_EOL;'`
  and enter the password when the process waits for input.
- Deploy `news/`, `sof/`, the regenerated homepages, and `robots.txt`.
  Open `/sof/` over HTTPS. News requires a PHP server and database, so it
  cannot run in a `file://` preview.
- On an existing deployment, verify `/sof/` first, then move the old
  `admin/` folder outside the document root to retire the old URL.
- Copy `sof/.user.ini` with the admin folder. If the host does not read it,
  set PHP `upload_max_filesize` to at least 4M and `post_max_size` to 8M.
- `/news/sitemap.php` lists public articles and the three news landing pages.
  Submit it in Search Console after setup when it returns XML.
