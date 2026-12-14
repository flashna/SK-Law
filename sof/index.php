<?php
declare(strict_types=1);
require __DIR__ . '/../news/common.php';

const COVER_MAX_BYTES = 4 * 1024 * 1024;

header('X-Robots-Tag: noindex, nofollow');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
ini_set('session.use_strict_mode', '1');
session_name('sklaw_news_admin');
session_set_cookie_params(['path' => '/sof/', 'secure' => true, 'httponly' => true, 'samesite' => 'Strict']);
session_start();
$_SESSION['csrf'] ??= bin2hex(random_bytes(32));

function redirect_admin(string $path = '/sof/'): void
{
    header('Location: ' . $path, true, 303);
    exit;
}

function cover_upload(): ?array
{
    $file = $_FILES['cover'] ?? null;
    if (!$file || $file['error'] === UPLOAD_ERR_NO_FILE) {
        return null;
    }
    if ($file['error'] !== UPLOAD_ERR_OK || $file['size'] > COVER_MAX_BYTES || !is_uploaded_file($file['tmp_name'])) {
        throw new InvalidArgumentException('ფოტო ვერ აიტვირთა. დასაშვები ზომაა 4 მბ.');
    }
    $image = @getimagesize($file['tmp_name']);
    if (!$image || !in_array($image['mime'], ['image/jpeg', 'image/png', 'image/webp'], true)) {
        throw new InvalidArgumentException('ატვირთე JPG, PNG ან WebP ფოტო.');
    }
    $contents = file_get_contents($file['tmp_name']);
    if ($contents === false || $contents === '') {
        throw new InvalidArgumentException('ფოტო ვერ წავიკითხეთ. აირჩიე ფაილი ხელახლა.');
    }
    return [$image['mime'], $contents];
}

$errorMessage = '';
$available = true;
$id = max(0, (int) ($_GET['edit'] ?? 0));
$editor = isset($_GET['edit']);
$deleteId = max(0, (int) ($_GET['delete'] ?? 0));
$deleteArticle = null;
$article = ['slug' => '', 'published_at' => null, 'cover_type' => null, 'cover_data' => null];
$translations = [];
$rows = [];
try {
    $config = news_config();
    $db = news_db($config);
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        if (!hash_equals($_SESSION['csrf'], (string) ($_POST['csrf'] ?? ''))) {
            http_response_code(403);
            exit('Invalid session token.');
        }
        $action = (string) ($_POST['action'] ?? '');
        if ($action === 'login') {
            $key = hash('sha256', (string) ($_SERVER['REMOTE_ADDR'] ?? 'unknown'));
            $db->exec('DELETE FROM news_login_limits WHERE expires_at < UTC_TIMESTAMP()');
            $query = $db->prepare('INSERT INTO news_login_limits (client_key, attempts, expires_at) VALUES (?, 1, UTC_TIMESTAMP() + INTERVAL 15 MINUTE) ON DUPLICATE KEY UPDATE attempts = LEAST(attempts + 1, 100)');
            $query->execute([$key]);
            $query = $db->prepare('SELECT attempts FROM news_login_limits WHERE client_key = ?');
            $query->execute([$key]);
            if ((int) $query->fetchColumn() > 8) {
                http_response_code(429);
                throw new InvalidArgumentException('ზედმეტად ბევრი მცდელობაა. სცადე 15 წუთში.');
            }
            $validPassword = password_verify((string) ($_POST['password'] ?? ''), $config['admin_password_hash']);
            if (!hash_equals($config['admin_user'], (string) ($_POST['username'] ?? '')) || !$validPassword) {
                throw new InvalidArgumentException('მომხმარებელი ან პაროლი არასწორია.');
            }
            $query = $db->prepare('DELETE FROM news_login_limits WHERE client_key = ?');
            $query->execute([$key]);
            session_regenerate_id(true);
            $_SESSION = ['admin' => true, 'csrf' => bin2hex(random_bytes(32))];
            redirect_admin();
        }
        if (empty($_SESSION['admin'])) {
            http_response_code(403);
            exit;
        }
        if ($action === 'logout') {
            $_SESSION = [];
            session_destroy();
            redirect_admin();
        }
        if ($action === 'delete') {
            $query = $db->prepare('DELETE FROM news_articles WHERE id = ?');
            $query->execute([max(0, (int) ($_POST['id'] ?? 0))]);
            $_SESSION['notice'] = $query->rowCount() ? 'სტატია წაიშალა.' : 'სტატია ვერ მოიძებნა.';
            redirect_admin();
        }
        if ($action !== 'save') {
            http_response_code(400);
            exit;
        }
        $editor = true;
        $id = max(0, (int) ($_POST['id'] ?? 0));
        $article['slug'] = trim((string) ($_POST['slug'] ?? ''));
        $publish = ($_POST['publication'] ?? '') === 'publish';
        $article['published_at'] = $publish ? 'requested' : null;
        foreach (NEWS_LANGUAGES as $language) {
            $input = $_POST['translations'][$language] ?? [];
            $translations[$language] = [
                'title' => trim((string) ($input['title'] ?? '')),
                'description' => trim((string) ($input['description'] ?? '')),
                'body' => trim((string) ($input['body'] ?? '')),
            ];
        }
        if (!preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/D', $article['slug']) || strlen($article['slug']) > 160) {
            throw new InvalidArgumentException('მისამართში გამოიყენე პატარა ლათინური ასოები, ციფრები და დეფისები.');
        }
        $complete = [];
        foreach ($translations as $language => $item) {
            if (strlen($item['title']) > 720 || strlen($item['description']) > 1200 || strlen($item['body']) > 200000) {
                throw new InvalidArgumentException('სტატიის ტექსტი დასაშვებ ზომას აჭარბებს.');
            }
            if (!in_array('', $item, true)) {
                $complete[$language] = true;
            }
        }
        if ($publish && !$complete) {
            throw new InvalidArgumentException('გამოსაქვეყნებლად ერთ ენაზე მაინც შეავსე სათაური, აღწერა და ტექსტი.');
        }
        $cover = cover_upload();
        $db->beginTransaction();
        if ($id) {
            $query = $db->prepare('SELECT cover_type, cover_data FROM news_articles WHERE id = ? FOR UPDATE');
            $query->execute([$id]);
            $existing = $query->fetch(PDO::FETCH_ASSOC);
            if (!$existing) {
                throw new InvalidArgumentException('სტატია ვერ მოიძებნა.');
            }
            $article['cover_type'] = $existing['cover_type'];
            $article['cover_data'] = $existing['cover_data'];
            $query = $db->prepare('UPDATE news_articles SET slug = ?, published_at = CASE WHEN ? = 1 THEN COALESCE(published_at, UTC_TIMESTAMP()) ELSE NULL END WHERE id = ?');
            $query->execute([$article['slug'], (int) $publish, $id]);
        } else {
            $query = $db->prepare('INSERT INTO news_articles (slug, published_at) VALUES (?, CASE WHEN ? = 1 THEN UTC_TIMESTAMP() ELSE NULL END)');
            $query->execute([$article['slug'], (int) $publish]);
            $id = (int) $db->lastInsertId();
        }
        if ($cover) {
            $query = $db->prepare('UPDATE news_articles SET cover_type = ?, cover_data = ? WHERE id = ?');
            $query->bindValue(1, $cover[0]);
            $query->bindValue(2, $cover[1], PDO::PARAM_LOB);
            $query->bindValue(3, $id, PDO::PARAM_INT);
            $query->execute();
        } elseif (isset($_POST['remove_cover'])) {
            $query = $db->prepare('UPDATE news_articles SET cover_type = NULL, cover_data = NULL WHERE id = ?');
            $query->execute([$id]);
        }
        $save = $db->prepare('INSERT INTO news_translations (article_id, language, title, description, body) VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE title = VALUES(title), description = VALUES(description), body = VALUES(body)');
        foreach ($translations as $language => $item) {
            $save->execute([$id, $language, $item['title'], $item['description'], $item['body']]);
        }
        $db->commit();
        $notice = $publish ? 'სტატია გამოქვეყნდა.' : 'მონახაზი შენახულია.';
        if ($cover) {
            $notice .= ' გარეკანის ფოტო განახლდა.';
        }
        $_SESSION[$publish ? 'publish_notice' : 'notice'] = $notice;
        redirect_admin('/sof/?edit=' . $id);
    }
    if (!empty($_SESSION['admin'])) {
        if ($deleteId) {
            $query = $db->prepare("SELECT a.id, a.slug,
                COALESCE((SELECT NULLIF(t.title, '') FROM news_translations t
                    WHERE t.article_id = a.id AND t.title <> ''
                    ORDER BY FIELD(t.language, 'ka', 'en', 'ru') LIMIT 1), a.slug) AS title
                FROM news_articles a WHERE a.id = ?");
            $query->execute([$deleteId]);
            $deleteArticle = $query->fetch(PDO::FETCH_ASSOC);
            if (!$deleteArticle) {
                http_response_code(404);
                throw new InvalidArgumentException('სტატია ვერ მოიძებნა.');
            }
        } elseif ($editor && $id) {
            $query = $db->prepare('SELECT slug, published_at, cover_type, cover_data FROM news_articles WHERE id = ?');
            $query->execute([$id]);
            $article = $query->fetch(PDO::FETCH_ASSOC);
            if (!$article) {
                http_response_code(404);
                throw new InvalidArgumentException('სტატია ვერ მოიძებნა.');
            }
            $query = $db->prepare('SELECT language, title, description, body FROM news_translations WHERE article_id = ?');
            $query->execute([$id]);
            foreach ($query->fetchAll(PDO::FETCH_ASSOC) as $item) {
                $translations[$item['language']] = $item;
            }
        } elseif (!$editor) {
            $rows = $db->query("SELECT a.id, a.slug, a.published_at,
                COALESCE(NULLIF(ka.title, ''), NULLIF(en.title, ''), NULLIF(ru.title, ''), a.slug) AS title
                FROM news_articles a
                LEFT JOIN news_translations ka ON ka.article_id = a.id AND ka.language = 'ka'
                LEFT JOIN news_translations en ON en.article_id = a.id AND en.language = 'en'
                LEFT JOIN news_translations ru ON ru.article_id = a.id AND ru.language = 'ru'
                ORDER BY a.id DESC")->fetchAll(PDO::FETCH_ASSOC);
        }
    }
} catch (InvalidArgumentException $error) {
    if (isset($db) && $db->inTransaction()) {
        $db->rollBack();
    }
    $errorMessage = $error->getMessage();
} catch (Throwable $error) {
    if (isset($db) && $db->inTransaction()) {
        $db->rollBack();
    }
    error_log($error->getMessage());
    if ($error instanceof PDOException && $error->getCode() === '23000') {
        $errorMessage = 'ეს მისამართი უკვე გამოიყენება.';
        $id = max(0, (int) ($_POST['id'] ?? 0));
    } else {
        http_response_code(503);
        $available = false;
        $errorMessage = 'სიახლეების პანელი დროებით მიუწვდომელია. გადაამოწმე MySQL-ის კონფიგურაცია და ცხრილები.';
    }
}
$authenticated = !empty($_SESSION['admin']);
$publishedCount = count(array_filter($rows, static fn(array $row): bool => $row['published_at'] !== null));
$notice = $_SESSION['notice'] ?? '';
$publishNotice = $_SESSION['publish_notice'] ?? '';
unset($_SESSION['notice'], $_SESSION['publish_notice']);
?>
<!doctype html>
<html lang="ka">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>სიახლეების მართვა | SK Law</title>
  <link rel="icon" href="/geo/assets/img/sklaw-favicon.png">
  <link rel="stylesheet" href="/geo/assets/css/home.css">
  <link rel="stylesheet" href="/news/news.css">
  <link rel="stylesheet" href="/sof/admin.css">
  <script defer src="/sof/cover-preview.js"></script>
  <script defer src="/sof/publication.js"></script>
</head>
<body class="admin-page<?= $authenticated ? '' : ' admin-page-login' ?>">
<header class="admin-header">
  <div class="admin-shell">
    <a class="admin-brand" href="/sof/" aria-label="SK Law — სიახლეების მართვა">
      <img src="/geo/assets/img/brand-mark.png" alt="" width="58" height="32">
      <span>SK Law</span>
    </a>
    <?php if ($authenticated): ?>
    <div class="admin-header-actions">
      <a href="/#news">საიტზე ნახვა <span aria-hidden="true">↗</span></a>
      <form method="post" action="/sof/">
        <input type="hidden" name="csrf" value="<?= h($_SESSION['csrf']) ?>">
        <button class="button secondary" name="action" value="logout">გასვლა</button>
      </form>
    </div>
    <?php endif; ?>
  </div>
</header>
<main class="admin-shell news-admin">
  <header class="admin-page-heading">
    <h1><?= $deleteArticle ? 'სტატიის წაშლა' : ($editor ? ($id ? 'სტატიის რედაქტირება' : 'ახალი სტატია') : 'სიახლეების მართვა') ?></h1>
    <?php if (!$authenticated && $available): ?><p>შედი სიახლეების გამოსაქვეყნებლად და სამართავად.</p><?php endif; ?>
  </header>
  <?php if ($errorMessage !== ''): ?><p class="news-alert" role="alert"><?= h($errorMessage) ?></p><?php endif; ?>
  <?php if ($notice !== ''): ?><p class="admin-notice" role="status"><?= h($notice) ?></p><?php endif; ?>
  <?php if ($available && empty($_SESSION['admin'])): ?>
    <form class="news-editor news-login news-admin-panel" method="post" action="/sof/">
      <input type="hidden" name="csrf" value="<?= h($_SESSION['csrf']) ?>">
      <label>მომხმარებელი<input name="username" autocomplete="username" required></label>
      <label>პაროლი<input type="password" name="password" autocomplete="current-password" required></label>
      <button class="button primary" name="action" value="login">შესვლა</button>
    </form>
  <?php elseif ($available && $deleteArticle): ?>
    <section class="news-admin-panel news-delete-panel" aria-labelledby="delete-title">
      <h2 id="delete-title"><?= h($deleteArticle['title']) ?></h2>
      <p>სტატია სამივე ენის ტექსტთან და გარეკანის ფოტოსთან ერთად წაიშლება. მისი აღდგენა ამ პანელიდან შეუძლებელია.</p>
      <form class="news-links" method="post" action="/sof/">
        <input type="hidden" name="csrf" value="<?= h($_SESSION['csrf']) ?>">
        <input type="hidden" name="id" value="<?= (int) $deleteArticle['id'] ?>">
        <a class="button secondary" href="/sof/">გაუქმება</a>
        <button class="button news-danger" name="action" value="delete">საბოლოოდ წაშლა</button>
      </form>
    </section>
  <?php elseif ($available && $editor && $article): ?>
    <div class="news-admin-toolbar">
      <a class="news-back" href="/sof/">← ყველა სტატია</a>
      <?php if ($id): ?>
      <div class="news-links">
        <span class="news-status <?= $article['published_at'] ? 'is-published' : '' ?>"><?= $article['published_at'] ? 'გამოქვეყნებული' : 'მონახაზი' ?></span>
        <a class="news-delete-link" href="/sof/?delete=<?= $id ?>">წაშლა</a>
      </div>
      <?php endif; ?>
    </div>
    <form class="news-editor admin-editor-grid" id="article-editor" action="/sof/" method="post" enctype="multipart/form-data" data-published="<?= $article['published_at'] && $errorMessage === '' ? 'true' : 'false' ?>">
      <input type="hidden" name="csrf" value="<?= h($_SESSION['csrf']) ?>">
      <input type="hidden" name="id" value="<?= $id ?>">
      <input type="hidden" name="action" value="save">
      <aside class="news-admin-panel admin-editor-settings">
      <h2>პარამეტრები</h2>
      <label>სტატიის მისამართი<input name="slug" value="<?= h($article['slug']) ?>" placeholder="legal-news" pattern="[a-z0-9]+(-[a-z0-9]+)*" maxlength="160" required></label>
      <?php $hasCover = !empty($article['cover_data']) && in_array($article['cover_type'], ['image/jpeg', 'image/png', 'image/webp'], true); ?>
      <img id="admin-cover-preview" class="admin-cover-preview" alt="გარეკანის ფოტო" <?= $hasCover ? 'src="data:' . h($article['cover_type']) . ';base64,' . base64_encode($article['cover_data']) . '"' : 'hidden' ?>>
      <label><?= $hasCover ? 'გარეკანის შეცვლა' : 'გარეკანის დამატება' ?> (JPG, PNG ან WebP, მაქს. 4 მბ)
        <input type="file" name="cover" accept="image/jpeg,image/png,image/webp" data-max-bytes="<?= COVER_MAX_BYTES ?>">
      </label>
      <?php if ($hasCover): ?>
      <label class="news-checkbox"><input type="checkbox" name="remove_cover"> არსებული ფოტოს მოცილება</label>
      <?php endif; ?>
      <p class="admin-cover-status" role="status"></p>
      </aside>
      <section class="admin-translations" aria-label="თარგმანები">
      <?php foreach (['ka' => 'ქართული', 'en' => 'English', 'ru' => 'Русский'] as $language => $label): ?>
      <details class="news-editor-language" <?= $language === 'ka' ? 'open' : '' ?>>
        <summary><span class="admin-language-code"><?= h(strtoupper($language)) ?></span> <span lang="<?= h($language) ?>"><?= h($label) ?></span></summary>
        <label>სათაური<input name="translations[<?= $language ?>][title]" maxlength="180" value="<?= h($translations[$language]['title'] ?? '') ?>"></label>
        <label>მოკლე აღწერა<textarea name="translations[<?= $language ?>][description]" rows="2" maxlength="300"><?= h($translations[$language]['description'] ?? '') ?></textarea></label>
        <label>ტექსტი<textarea name="translations[<?= $language ?>][body]" rows="9"><?= h($translations[$language]['body'] ?? '') ?></textarea></label>
      </details>
      <?php endforeach; ?>
      </section>
      <div class="news-links admin-editor-actions">
        <button class="button primary" name="publication" value="publish">გამოქვეყნება</button>
        <button class="button secondary" name="publication" value="draft">მონახაზად შენახვა</button>
      </div>
    </form>
  <?php elseif ($available): ?>
    <div class="news-admin-toolbar admin-list-toolbar">
      <dl class="admin-stats">
        <div><dt>ყველა სტატია</dt><dd><?= count($rows) ?></dd></div>
        <div><dt>გამოქვეყნებული</dt><dd><?= $publishedCount ?></dd></div>
        <div><dt>მონახაზი</dt><dd><?= count($rows) - $publishedCount ?></dd></div>
      </dl>
      <a class="button primary" href="/sof/?edit=0"><span aria-hidden="true">+</span> ახალი სტატია</a>
    </div>
    <?php if ($deleteId && !$deleteArticle): ?><a class="news-back" href="/sof/">← ყველა სტატია</a><?php endif; ?>
    <?php if (!$rows && !$deleteId): ?><p class="news-admin-panel news-summary">სტატიები ჯერ არ არის დამატებული.</p><?php endif; ?>
    <div class="news-list">
    <?php foreach ($rows as $row): ?>
      <article class="news-admin-item">
        <div>
          <h2><a href="/sof/?edit=<?= (int) $row['id'] ?>"><?= h($row['title']) ?></a></h2>
          <p class="news-slug"><?= h($row['slug']) ?></p>
        </div>
        <div class="news-links">
          <span class="news-status <?= $row['published_at'] ? 'is-published' : '' ?>"><?= $row['published_at'] ? 'გამოქვეყნებული' : 'მონახაზი' ?></span>
          <a class="button secondary" href="/sof/?edit=<?= (int) $row['id'] ?>">რედაქტირება</a>
          <a class="news-delete-link" href="/sof/?delete=<?= (int) $row['id'] ?>" aria-label="<?= h('წაშლა — ' . $row['title']) ?>">წაშლა</a>
        </div>
      </article>
    <?php endforeach; ?>
    </div>
  <?php endif; ?>
</main>
<div id="publish-snackbar" class="admin-snackbar" role="status" aria-atomic="true" <?= $publishNotice === '' ? 'hidden' : '' ?>>
  <span id="publish-snackbar-message"><?= h($publishNotice) ?></span>
  <button type="button" id="publish-snackbar-close" aria-label="შეტყობინების დახურვა">×</button>
</div>
</body>
</html>
