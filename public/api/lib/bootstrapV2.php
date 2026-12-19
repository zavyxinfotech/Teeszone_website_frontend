<?php

declare(strict_types=1);

function ensureV2Schema(PDO $pdo): void
{
    static $done = false;
    if ($done) {
        return;
    }
    $done = true;

    try {
        $check = $pdo->query("SHOW TABLES LIKE 'enquiries'")->fetchColumn();
        if (!$check) {
            $sqlPath = __DIR__ . '/../sql/schema_v2.sql';
            if (is_file($sqlPath)) {
                $sql = file_get_contents($sqlPath);
                if ($sql !== false) {
                    $statements = array_filter(array_map('trim', explode(';', $sql)));
                    foreach ($statements as $stmt) {
                        if ($stmt !== '' && !str_starts_with($stmt, '--')) {
                            $pdo->exec($stmt);
                        }
                    }
                }
            }
        }

        // Ensure admin_users has role & permissions columns
        $cols = $pdo->query('SHOW COLUMNS FROM admin_users')->fetchAll(PDO::FETCH_COLUMN);
        if (!in_array('role', $cols, true)) {
            $pdo->exec("ALTER TABLE admin_users ADD COLUMN role VARCHAR(40) NOT NULL DEFAULT 'super_admin' AFTER email");
        }
        if (!in_array('permissions', $cols, true)) {
            $pdo->exec("ALTER TABLE admin_users ADD COLUMN permissions JSON NULL AFTER role");
        }
    } catch (Throwable $e) {
        error_log('[TeesZone ensureV2Schema] ' . $e->getMessage());
    }
}

function syncLegacySchoolEnquiries(PDO $pdo): void
{
    try {
        $legacyExists = $pdo->query("SHOW TABLES LIKE 'school_uniform_enquiries'")->fetchColumn();
        if (!$legacyExists) {
            return;
        }

        $sql = "
            INSERT IGNORE INTO enquiries (
                reference_no,
                category,
                customer_name,
                organization_name,
                email,
                phone,
                city_district,
                requirement_type,
                quantity,
                preferred_contact,
                message,
                details_json,
                status,
                submission_token,
                source_page,
                legacy_school_enquiry_id,
                created_at,
                updated_at
            )
            SELECT
                CONCAT('TZ-SCH-', LPAD(s.id, 5, '0')),
                'school',
                s.contact_person,
                s.school_name,
                NULL,
                s.mobile_number,
                s.city_district,
                'School Uniforms',
                s.student_strength,
                'Phone',
                COALESCE(s.other_challenge, ''),
                JSON_OBJECT(
                    'uniformRequirements', s.uniform_requirements,
                    'studentStrength', s.student_strength,
                    'currentChallenges', s.current_challenges,
                    'otherChallenge', s.other_challenge,
                    'deliveryRequirement', s.delivery_requirement,
                    'specificDeliveryDate', s.specific_delivery_date
                ),
                s.enquiry_status,
                s.submission_token,
                '/school-uniform-enquiry',
                s.id,
                s.created_at,
                s.updated_at
            FROM school_uniform_enquiries s
            LEFT JOIN enquiries e ON e.legacy_school_enquiry_id = s.id
            WHERE e.id IS NULL
        ";
        $pdo->exec($sql);
    } catch (Throwable $e) {
        error_log('[TeesZone syncLegacySchoolEnquiries] ' . $e->getMessage());
    }
}
