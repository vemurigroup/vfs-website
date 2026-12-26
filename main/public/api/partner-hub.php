<?php
// Partner Hub login. POST {"username": "...", "password": "..."} (JSON).
// On success returns the Partner Hub data; on failure 401 after a short delay
// (slows down password guessing). The password is checked against a salted
// PBKDF2-SHA256 hash in ../partner-data/credentials.json — set it with
// `npm run partner-password -- <username> <password>`. The partner-data folder
// refuses direct requests (its .htaccess), so this is the only way in.
// Keep in sync with the dev/preview emulation in vite.config.js.

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');

function fail($status, $message) {
    http_response_code($status);
    echo json_encode(['error' => $message]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    fail(405, 'Method not allowed');
}

$body = file_get_contents('php://input', false, null, 0, 2048);
$input = json_decode($body, true);
$username = (is_array($input) && is_string($input['username'] ?? null)) ? strtolower(trim($input['username'])) : '';
$password = (is_array($input) && is_string($input['password'] ?? null)) ? $input['password'] : '';

$dataDir = __DIR__ . '/../partner-data';
$cred = json_decode((string) @file_get_contents($dataDir . '/credentials.json'), true);
if (!is_array($cred) || ($cred['algorithm'] ?? '') !== 'pbkdf2-sha256') {
    fail(500, 'Partner Hub login is not configured');
}

$calc = base64_encode(hash_pbkdf2('sha256', $password, base64_decode($cred['salt']), (int) $cred['iterations'], 32, true));
// Compare both in constant time, and always evaluate both.
$userOk = hash_equals((string) $cred['username'], $username);
$passOk = hash_equals((string) $cred['hash'], $calc);

if (!($userOk && $passOk)) {
    usleep(800000);
    fail(401, 'Invalid username or password');
}

$data = @file_get_contents($dataDir . '/partners.json');
if ($data === false) {
    fail(500, 'Partner Hub data missing');
}
echo $data;
