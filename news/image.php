<?php
declare(strict_types=1);
require __DIR__ . '/common.php';

try {
    $db = news_db(news_config());
    $query = $db->prepare('SELECT cover_type, cover_data FROM news_articles WHERE slug = ? AND published_at IS NOT NULL');
    $query->execute([(string) ($_GET['article'] ?? '')]);
    $cover = $query->fetch(PDO::FETCH_ASSOC);
} catch (Throwable $error) {
    error_log($error->getMessage());
    http_response_code(503);
    exit;
}
if (!$cover || !$cover['cover_data'] || !in_array($cover['cover_type'], ['image/jpeg', 'image/png', 'image/webp'], true)) {
    http_response_code(404);
    exit;
}
header('Content-Type: ' . $cover['cover_type']);
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-cache');
$etag = '"' . hash('sha256', $cover['cover_data']) . '"';
header('ETag: ' . $etag);
if (in_array($etag, array_map('trim', explode(',', $_SERVER['HTTP_IF_NONE_MATCH'] ?? '')), true)) {
    http_response_code(304);
    exit;
}
echo $cover['cover_data'];
