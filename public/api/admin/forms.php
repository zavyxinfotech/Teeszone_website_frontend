<?php

declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../lib/http.php';
require_once __DIR__ . '/../lib/rbac.php';
require_once __DIR__ . '/../lib/audit.php';
require_once __DIR__ . '/../lib/bootstrapV2.php';

$config = getAppConfig();
applyCorsHeaders($config['security']['allowed_origins']);
requireMethod(['GET', 'POST']);

try {
    $pdo = getDbConnection();
    ensureV2Schema($pdo);

    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        requireAdmin();
        $rows = $pdo->query('SELECT * FROM form_configs ORDER BY id ASC')->fetchAll();
        foreach ($rows as &$r) {
            $r['id'] = (int) $r['id'];
            $r['is_active'] = (bool) $r['is_active'];
            $r['fields'] = json_decode((string) ($r['fields_json'] ?? '[]'), true) ?: [];
            unset($r['fields_json']);
        }
        sendJson(200, ['success' => true, 'forms' => $rows]);
    }

    verifyCsrfToken();
    $admin = requirePermission('*');
    $input = readJsonInput();

    $formKey = cleanText($input['formKey'] ?? '', 60);
    $formName = cleanText($input['formName'] ?? '', 160);
    $pagePath = cleanText($input['pagePath'] ?? '/', 120);
    $description = cleanText($input['description'] ?? '', 1000);
    $confirmationMessage = cleanText($input['confirmationMessage'] ?? '', 1000);
    $notifyEmails = cleanText($input['notifyEmails'] ?? '', 500);
    $isActive = isset($input['isActive']) ? ($input['isActive'] ? 1 : 0) : 1;
    $fieldsJson = json_encode(array_values((array) ($input['fields'] ?? [])), JSON_UNESCAPED_UNICODE);

    if ($formKey === '' || $formName === '') {
        sendJson(422, ['success' => false, 'message' => 'formKey and formName are required.']);
    }

    $stmt = $pdo->prepare('SELECT id FROM form_configs WHERE form_key = :fk LIMIT 1');
    $stmt->execute([':fk' => $formKey]);
    if ($stmt->fetch()) {
        $pdo->prepare(
            'UPDATE form_configs SET form_name=:fn, page_path=:pp, description=:d, confirmation_message=:cm, notify_emails=:ne, fields_json=:fj, is_active=:act WHERE form_key=:fk'
        )->execute([
            ':fn' => $formName, ':pp' => $pagePath, ':d' => $description,
            ':cm' => $confirmationMessage, ':ne' => $notifyEmails, ':fj' => $fieldsJson,
            ':act' => $isActive, ':fk' => $formKey,
        ]);
    } else {
        $pdo->prepare(
            'INSERT INTO form_configs (form_key, form_name, page_path, description, confirmation_message, notify_emails, fields_json, is_active)
             VALUES (:fk, :fn, :pp, :d, :cm, :ne, :fj, :act)'
        )->execute([
            ':fk' => $formKey, ':fn' => $formName, ':pp' => $pagePath, ':d' => $description,
            ':cm' => $confirmationMessage, ':ne' => $notifyEmails, ':fj' => $fieldsJson,
            ':act' => $isActive,
        ]);
    }

    logAdminAction($pdo, $admin, 'form_config_save', 'form_config', $formKey);
    sendJson(200, ['success' => true, 'message' => 'Form configuration saved.']);
} catch (Throwable $e) {
    handleEndpointException($e, 'TeesZone Forms Error', 'Failed to process form configuration.');
}
