<?php
/**
 * db.php
 * ---------------------------------------------------------
 * Creates a single shared PDO connection to MySQL.
 * Every page that needs the database includes this file.
 * ---------------------------------------------------------
 */

require_once __DIR__ . '/config.php';

try {
    $dsn = 'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4';

    $pdo = new PDO($dsn, DB_USER, DB_PASS, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ]);
} catch (PDOException $e) {
    // Never leak raw DB credentials or SQL to the browser.
    http_response_code(500);
    die('<div style="font-family:sans-serif;padding:40px;color:#fff;background:#14181c;">
            <h2 style="color:#ff5c5c;">Database connection failed</h2>
            <p>CineVault could not connect to MySQL. Please make sure:</p>
            <ul>
                <li>Apache and MySQL are running in XAMPP</li>
                <li>The <code>cinevault</code> database has been imported</li>
                <li>Your credentials in <code>config.php</code> are correct</li>
            </ul>
         </div>');
}
