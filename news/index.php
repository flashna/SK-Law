<?php
declare(strict_types=1);
require __DIR__ . '/common.php';

$language = (string) ($_GET['lang'] ?? 'ka');
$language = in_array($language, NEWS_LANGUAGES, true) ? $language : 'ka';
$inline = ($_GET['view'] ?? '') === 'inline';
$slug = $inline ? '' : (string) ($_GET['article'] ?? '');
[$news, $home, $empty, $missing, $unavailable, $description, $readMore] = [
    'ka' => ['სიახლეები', 'მთავარი', 'სიახლეები მალე დაემატება.', 'სტატია ვერ მოიძებნა.', 'სიახლეები დროებით მიუწვდომელია.', 'SK Law-ის სიახლეები და იურიდიული სტატიები.', 'ვრცლად'],
    'en' => ['News', 'Home', 'News will be added soon.', 'Article not found.', 'News is temporarily unavailable.', 'News and legal articles from SK Law.', 'Read more'],
    'ru' => ['Новости', 'Главная', 'Скоро здесь появятся новости.', 'Статья не найдена.', 'Новости временно недоступны.', 'Новости и юридические статьи SK Law.', 'Подробнее'],
][$language];
$article = null;
$articles = [];
$alternates = NEWS_LANGUAGES;
$errorMessage = '';
try {
    $db = news_db(news_config());
    $base = 'SELECT a.slug, a.published_at, a.cover_type, SHA2(a.cover_data, 256) AS cover_version, t.title, t.description FROM news_articles a JOIN news_translations t ON t.article_id = a.id WHERE a.published_at IS NOT NULL AND t.language = ? AND t.title <> \'\' AND t.description <> \'\' AND t.body <> \'\'';
    if ($slug === '') {
        $columns = $inline ? str_replace('t.description FROM', 't.description, t.body FROM', $base) : $base;
        $query = $db->prepare($columns . ' ORDER BY a.published_at DESC, a.id DESC');
        $query->execute([$language]);
        $articles = $query->fetchAll(PDO::FETCH_ASSOC);
    } else {
        $query = $db->prepare(str_replace('t.description FROM', 't.description, t.body FROM', $base) . ' AND a.slug = ?');
        $query->execute([$language, $slug]);
        $article = $query->fetch(PDO::FETCH_ASSOC);
        if (!$article) {
            http_response_code(404);
            $errorMessage = $missing;
        } else {
            $query = $db->prepare('SELECT t.language FROM news_translations t JOIN news_articles a ON a.id = t.article_id WHERE a.slug = ? AND t.title <> \'\' AND t.description <> \'\' AND t.body <> \'\'');
            $query->execute([$slug]);
            $alternates = $query->fetchAll(PDO::FETCH_COLUMN);
        }
    }
} catch (Throwable $error) {
    error_log($error->getMessage());
    http_response_code(503);
    $errorMessage = $unavailable;
}
if ($inline) {
    header('X-Robots-Tag: noindex');
    header('Cache-Control: no-cache');
    if ($errorMessage !== '' || !$articles): ?>
      <p class="news-summary"><?= h($errorMessage ?: $empty) ?></p>
    <?php else: ?>
      <div class="home-news-grid">
      <?php foreach ($articles as $item): ?>
        <article class="home-news-card">
          <?php if ($item['cover_type']): ?><img loading="lazy" src="<?= h(news_image_url($item['slug'], $item['cover_version'])) ?>" alt=""><?php endif; ?>
          <div class="home-news-copy">
            <time datetime="<?= h(substr($item['published_at'], 0, 10)) ?>"><?= h(substr($item['published_at'], 0, 10)) ?></time>
            <h3><?= h($item['title']) ?></h3>
            <p><?= h($item['description']) ?></p>
            <details>
              <summary><?= h($readMore) ?></summary>
              <div class="home-news-body"><?= h($item['body']) ?></div>
            </details>
          </div>
        </article>
      <?php endforeach; ?>
      </div>
    <?php endif;
    exit;
}
$title = ($article['title'] ?? ($errorMessage ?: $news)) . ' | SK Law';
$description = $article['description'] ?? $description;
$url = NEWS_ORIGIN . news_url($language, $slug);
$image = NEWS_ORIGIN . ($article && $article['cover_type'] ? news_image_url($slug, $article['cover_version']) : '/geo/assets/img/office-about.jpg');
?>
<!doctype html>
<html lang="<?= h($language) ?>">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title><?= h($title) ?></title>
  <meta name="description" content="<?= h($description) ?>">
  <link rel="icon" href="/geo/assets/img/sklaw-favicon.png">
  <link rel="stylesheet" href="/geo/assets/css/home.css">
  <link rel="stylesheet" href="/news/news.css">
<?php if ($errorMessage === ''): ?>
  <link rel="canonical" href="<?= h($url) ?>">
  <?php foreach ($alternates as $alternate): ?>
  <link rel="alternate" hreflang="<?= h($alternate) ?>" href="<?= h(NEWS_ORIGIN . news_url($alternate, $slug)) ?>">
  <?php endforeach; ?>
  <meta property="og:type" content="<?= $article ? 'article' : 'website' ?>">
  <meta property="og:title" content="<?= h($title) ?>">
  <meta property="og:url" content="<?= h($url) ?>">
  <meta property="og:description" content="<?= h($description) ?>">
  <meta property="og:image" content="<?= h($image) ?>">
<?php endif; ?>
</head>
<body>
<header class="site-header">
  <div class="wrap header-layout">
    <a class="brand" href="<?= h(NEWS_HOME[$language]) ?>" aria-label="SK Law"><img src="/geo/assets/img/brand-mark.png" alt="" width="58" height="32"></a>
    <div class="news-links">
      <a href="<?= h(NEWS_HOME[$language]) ?>"><?= h($home) ?></a>
      <?php foreach (NEWS_LANGUAGES as $option): ?>
      <a lang="<?= h($option) ?>" <?= $option === $language ? 'aria-current="page"' : '' ?> href="<?= h(news_url($option, $errorMessage === '' && in_array($option, $alternates, true) ? $slug : '')) ?>"><?= h(strtoupper($option)) ?></a>
      <?php endforeach; ?>
    </div>
  </div>
</header>
<main class="wrap section">
<?php if ($article): ?>
  <article class="news-article">
    <a class="news-back" href="<?= h(news_url($language)) ?>">← <?= h($news) ?></a>
    <time datetime="<?= h(substr($article['published_at'], 0, 10)) ?>"><?= h(substr($article['published_at'], 0, 10)) ?></time>
    <h1><?= h($article['title']) ?></h1>
    <p class="news-summary"><?= h($description) ?></p>
    <?php if ($article['cover_type']): ?><img class="news-cover" src="<?= h(news_image_url($slug, $article['cover_version'])) ?>" alt=""><?php endif; ?>
    <div class="news-body"><?= h($article['body']) ?></div>
  </article>
<?php else: ?>
  <h1><?= h($news) ?></h1>
  <?php if ($errorMessage !== '' || !$articles): ?><p class="news-summary"><?= h($errorMessage ?: $empty) ?></p><?php endif; ?>
  <div class="news-grid">
  <?php foreach ($articles as $item): ?>
    <article class="news-card">
      <?php if ($item['cover_type']): ?><img class="news-cover" loading="lazy" src="<?= h(news_image_url($item['slug'], $item['cover_version'])) ?>" alt=""><?php endif; ?>
      <div>
        <time datetime="<?= h(substr($item['published_at'], 0, 10)) ?>"><?= h(substr($item['published_at'], 0, 10)) ?></time>
        <h2><a href="<?= h(news_url($language, $item['slug'])) ?>"><?= h($item['title']) ?></a></h2>
        <p><?= h($item['description']) ?></p>
      </div>
    </article>
  <?php endforeach; ?>
  </div>
<?php endif; ?>
</main>
</body>
</html>
