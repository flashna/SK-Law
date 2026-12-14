<?php
declare(strict_types=1);

const NEWS_LANGUAGES = ['ka', 'en', 'ru'];
const NEWS_ORIGIN = 'https://sklaw.ge';
const NEWS_HOME = ['ka' => '/', 'en' => '/eng/', 'ru' => '/rus/'];

function news_config(): array
{
    $path = dirname(__DIR__, 2) . '/sklaw-news-config.php';
    if (!is_file($path)) {
        throw new RuntimeException('News configuration is missing.');
    }
    return require $path;
}

function news_db(array $config): PDO
{
    return new PDO(
        'mysql:host=' . $config['db_host'] . ';dbname=' . $config['db_name'] . ';charset=utf8mb4',
        $config['db_user'],
        $config['db_password'],
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_EMULATE_PREPARES => false]
    );
}

function h(?string $value): string
{
    return htmlspecialchars($value ?? '', ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function news_url(string $language, string $slug = ''): string
{
    return '/news/?' . http_build_query($slug === '' ? ['lang' => $language] : ['lang' => $language, 'article' => $slug]);
}

function news_image_url(string $slug, ?string $version = null): string
{
    return '/news/image.php?' . http_build_query(['article' => $slug, 'v' => $version]);
}
