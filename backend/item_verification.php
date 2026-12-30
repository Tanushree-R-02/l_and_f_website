<?php

// IMPORTANT: No spaces or blank lines before <?php

// CORS headers
header("Access-Control-Allow-Origin: https://landfwebsite.vercel.app");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");
header("Vary: Origin");

// Handle preflight request
if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

// Include database connection AFTER headers
require_once __DIR__ . "/db.php";

// Check database connection
if (!isset($conn) || $conn === false) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Database connection failed."
    ]);

    exit;
}

/* =========================
   GET LOST ITEMS
========================= */

if ($_SERVER["REQUEST_METHOD"] === "GET") {

    $sql = "
        SELECT
            items.id,
            items.item_name,
            items.description,
            items.category,
            items.location,
            items.item_type,
            items.image,
            items.posted_by,
            items.created_at,
            COALESCE(items.verification_status, 'Pending')
                AS verification_status,
            items.rejection_reason,
            users.name AS posted_by_name,
            users.email AS posted_by_email

        FROM items

        LEFT JOIN users
            ON items.posted_by = users.id

        WHERE items.item_type = 'Lost'

        ORDER BY items.created_at DESC
    ";

    $result = pg_query($conn, $sql);

    if ($result === false) {

        error_log("Item verification fetch failed: " . pg_last_error($conn));

        http_response_code(500);

        echo json_encode([
            "success" => false,
            "message" => "Unable to fetch Lost items."
        ]);

        exit;
    }

    $items = [];

    while ($row = pg_fetch_assoc($result)) {
        $items[] = $row;
    }

    echo json_encode($items);
    exit;
}

/* =========================
   VERIFY / REJECT ITEM
========================= */

if ($_SERVER["REQUEST_METHOD"] === "POST") {

    $item_id = $_POST["item_id"] ?? "";
    $status = $_POST["status"] ?? "";

    $rejection_reason = trim(
        $_POST["rejection_reason"] ?? ""
    );

    if ($item_id === "" || !is_numeric($item_id)) {

        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "Valid Item ID is required."
        ]);

        exit;
    }

    if (
        $status !== "Verified" &&
        $status !== "Rejected"
    ) {

        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "Invalid verification status."
        ]);

        exit;
    }

    if (
        $status === "Rejected" &&
        $rejection_reason === ""
    ) {

        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "Please enter a rejection reason."
        ]);

        exit;
    }

    if ($status === "Verified") {

        $sql = "
            UPDATE items
            SET
                verification_status = $1,
                rejection_reason = NULL
            WHERE id = $2
            AND item_type = 'Lost'
        ";

        $params = [$status, $item_id];
    } else {

        $sql = "
            UPDATE items
            SET
                verification_status = $1,
                rejection_reason = $2
            WHERE id = $3
            AND item_type = 'Lost'
        ";

        $params = [
            $status,
            $rejection_reason,
            $item_id
        ];
    }

    $result = pg_query_params(
        $conn,
        $sql,
        $params
    );

    if ($result && pg_affected_rows($result) > 0) {

        echo json_encode([
            "success" => true,
            "message" => "Item marked as " . $status
        ]);
    } else {

        echo json_encode([
            "success" => false,
            "message" => "Unable to update item."
        ]);
    }

    exit;
}

// Invalid request
http_response_code(405);

echo json_encode([
    "success" => false,
    "message" => "Invalid request method."
]);
