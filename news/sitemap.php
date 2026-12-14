<?php
declare(strict_types=1);
require __DIR__ . '/common.php';

try {
    $db = news_db(news_config());
    $rows = $db->query("SELECT a.slug, t.language FROM news_articles a JOIN news_translations t ON t.article_id = a.id WHERE a.published_at IS NOT NULL AND t.title <> '' AND t.description <> '' AND t.body <> ''")->fetchAll(PDO::FETCH_ASSOC);
} catch (Throwable $error) {
    error_log($error->getMessage());
    http_response_code(503);
    exit;
}

header('Content-Type: application/xml; charset=utf-8');
echo '<?xml version="1.0" encoding="UTF-8"?>', "\n", '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', "\n";
foreach (NEWS_LANGUAGES as $language) {
    echo '<url><loc>', h(NEWS_ORIGIN . news_url($language)), '</loc></url>', "\n";
}
foreach ($rows as $row) {
    echo '<url><loc>', h(NEWS_ORIGIN . news_url($row['language'], $row['slug'])), '</loc></url>', "\n";
}
echo '</urlset>', "\n";
