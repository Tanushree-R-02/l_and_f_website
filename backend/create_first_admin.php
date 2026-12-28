<?php
// Run from a terminal only: php create_first_admin.php "Name" email password
if (PHP_SAPI !== "cli") {
    http_response_code(403);
    exit;
}
if ($argc !== 4) {
    exit("Usage: php create_first_admin.php \"Name\" email password\n");
}
include __DIR__ . "/db.php";
$result = pg_query_params(
    $conn,
    "INSERT INTO users (name, email, password, role, status)
     VALUES ($1, $2, $3, 'admin', 'Active')",
    [$argv[1], $argv[2], $argv[3]]
);
echo $result ? "Admin created.\n" : "Could not create admin.\n";
