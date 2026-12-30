
<?php

include "db.php";

header("Access-Control-Allow-Origin: https://landfwebsite.vercel.app");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER["REQUEST_METHOD"] == "OPTIONS") {
    exit;
}

/* =========================
   GET LOST ITEMS
========================= */

if ($_SERVER["REQUEST_METHOD"] == "GET") {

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

    if (!$result) {

        http_response_code(500);

        echo json_encode([
            "success" => false,
            "message" => "Unable to fetch Lost items.",
            "error" => pg_last_error($conn)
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

if ($_SERVER["REQUEST_METHOD"] == "POST") {

    $item_id = $_POST["item_id"] ?? "";
    $status = $_POST["status"] ?? "";

    $rejection_reason = trim(
        $_POST["rejection_reason"] ?? ""
    );

    if ($item_id == "" || !is_numeric($item_id)) {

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
            "message" => "Unable to update item.",
            "error" => pg_last_error($conn)
        ]);
    }

    exit;
}

echo json_encode([
    "success" => false,
    "message" => "Invalid request method."
]);

?>
