<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

const ALLOWED_STATUSES = ['Pending', 'Contacted', 'Site Visit', 'Converted', 'Not Interested'];
const FIELDS = [
    'name',
    'phone',
    'config',
    'source',
    'reference_id',
    'page_url',
    'utm_source',
    'utm_medium',
    'utm_campaign',
    'utm_term',
    'utm_content',
    'utm_id',
    'gclid',
];
const FALLBACK_HASH = '8e1acb899a0aa9da561c85b58344fb513727393489525dd55f22fdf035fcda91';

function sendJson(int $status, array $payload): void {
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function leadsFilePath(): string {
    $parent = dirname(__DIR__, 2);
    if ($parent && @is_writable($parent)) {
        return $parent . DIRECTORY_SEPARATOR . 'globalmumbai_leads.json';
    }
    return __DIR__ . DIRECTORY_SEPARATOR . 'leads-data.json';
}

function readLeads(string $file): array {
    if (!file_exists($file)) {
        return [];
    }
    $raw = @file_get_contents($file);
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function mutateLeads(string $file, callable $mutator) {
    $fp = @fopen($file, 'c+');
    if (!$fp) {
        sendJson(500, ['error' => 'Could not open leads storage']);
    }
    if (!flock($fp, LOCK_EX)) {
        fclose($fp);
        sendJson(500, ['error' => 'Could not lock leads storage']);
    }
    $size = filesize($file);
    $raw = $size > 0 ? fread($fp, $size) : '';
    $leads = ($raw !== false && trim($raw) !== '') ? json_decode($raw, true) : [];
    if (!is_array($leads)) {
        $leads = [];
    }

    $result = $mutator($leads);

    ftruncate($fp, 0);
    rewind($fp);
    fwrite($fp, json_encode($leads, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
    fflush($fp);
    flock($fp, LOCK_UN);
    fclose($fp);

    return $result;
}

function verifyPassword(): void {
    $given = (string)($_SERVER['HTTP_X_SUBMISSIONS_PASSWORD'] ?? '');
    $envPass = getenv('SUBMISSIONS_PASSWORD');
    if (is_string($envPass) && $envPass !== '') {
        if (!hash_equals($envPass, $given)) {
            sendJson(401, ['error' => 'Unauthorized']);
        }
        return;
    }
    if (!hash_equals(FALLBACK_HASH, hash('sha256', $given))) {
        sendJson(401, ['error' => 'Unauthorized']);
    }
}

function uuidv4(): string {
    $data = random_bytes(16);
    $data[6] = chr((ord($data[6]) & 0x0f) | 0x40);
    $data[8] = chr((ord($data[8]) & 0x3f) | 0x80);
    return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($data), 4));
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$file = leadsFilePath();

if ($method === 'POST') {
    $rawBody = file_get_contents('php://input');
    if ($rawBody === false || strlen($rawBody) > 10000) {
        sendJson(400, ['error' => 'Invalid request body']);
    }
    $body = json_decode($rawBody, true);
    if (!is_array($body)) {
        sendJson(400, ['error' => 'Invalid JSON']);
    }

    $lead = [
        'id' => uuidv4(),
        'created_at' => gmdate('c'),
        'status' => 'Pending',
    ];
    foreach (FIELDS as $field) {
        $lead[$field] = mb_substr((string)($body[$field] ?? ''), 0, 300, 'UTF-8');
    }

    $digits = preg_replace('/\D+/', '', $lead['phone']);
    if (mb_strlen(trim($lead['name']), 'UTF-8') < 2 || strlen((string)$digits) < 10) {
        sendJson(400, ['error' => 'Invalid name or phone']);
    }

    mutateLeads($file, static function (array &$leads) use ($lead): void {
        $leads[] = $lead;
    });

    sendJson(201, ['ok' => true, 'id' => $lead['id']]);
}

if ($method === 'GET') {
    verifyPassword();
    sendJson(200, ['leads' => readLeads($file)]);
}

if ($method === 'PATCH') {
    verifyPassword();
    $rawBody = file_get_contents('php://input');
    $body = json_decode($rawBody ?: '', true);
    $id = (string)($body['id'] ?? '');
    $status = (string)($body['status'] ?? '');

    if ($id === '' || !in_array($status, ALLOWED_STATUSES, true)) {
        sendJson(400, ['error' => 'Invalid lead id or status']);
    }

    $updated = mutateLeads($file, static function (array &$leads) use ($id, $status): bool {
        foreach ($leads as &$item) {
            if (($item['id'] ?? '') === $id) {
                $item['status'] = $status;
                return true;
            }
        }
        return false;
    });

    if (!$updated) {
        sendJson(404, ['error' => 'Lead not found']);
    }

    sendJson(200, ['ok' => true, 'id' => $id, 'status' => $status]);
}

sendJson(405, ['error' => 'Method not allowed']);
