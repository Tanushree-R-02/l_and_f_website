<?php

include "db.php";

header("Access-Control-Allow-Origin: https://landfwebsite.vercel.app");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER["REQUEST_METHOD"] == "OPTIONS") {
    exit;
}

// POST - Submit a claim
if ($_SERVER["REQUEST_METHOD"] == "POST") {

    $item_id = $_POST["item_id"] ?? "";
    $user_id = $_POST["user_id"] ?? "";
    $lost_item_id = $_POST["lost_item_id"] ?? "";
    $claim_message = trim($_POST["claim_message"] ?? "");

    if (
        !ctype_digit((string)$item_id) ||
        !ctype_digit((string)$user_id) ||
        !ctype_digit((string)$lost_item_id) ||
        $claim_message === ""
    ) {
        echo "Please provide valid claim details.";
        exit;
    }

    // Start transaction
    pg_query($conn, "BEGIN");

    // Lock the Found item while processing this claim.
    // The admin approval code must use the same lock.
    $found_sql = "SELECT id, item_name, category
                  FROM items
                  WHERE id = $1
                  AND LOWER(item_type) = 'found'
                  FOR UPDATE";

    $found_result = pg_query_params(
        $conn,
        $found_sql,
        [$item_id]
    );

    if (!$found_result || pg_num_rows($found_result) == 0) {
        pg_query($conn, "ROLLBACK");
        echo "Found item does not exist.";
        exit;
    }

    $found_item = pg_fetch_assoc($found_result);

    // Check the exact Lost report
    $lost_sql = "SELECT id
                 FROM items
                 WHERE id = $1
                 AND posted_by = $2
                 AND LOWER(item_type) = 'lost'
                 AND LOWER(TRIM(verification_status)) = 'verified'
                 AND LOWER(TRIM(item_name)) = LOWER(TRIM($3))
                 AND LOWER(TRIM(category)) = LOWER(TRIM($4))";

    $lost_result = pg_query_params(
        $conn,
        $lost_sql,
        [
            $lost_item_id,
            $user_id,
            $found_item["item_name"],
            $found_item["category"]
        ]
    );

    if (!$lost_result || pg_num_rows($lost_result) == 0) {
        pg_query($conn, "ROLLBACK");
        echo "Your selected Lost report is not verified or does not belong to you.";
        exit;
    }

    // Check whether another claim is already Approved
    $approved_sql = "SELECT id
                     FROM claims
                     WHERE item_id = $1
                     AND status = 'Approved'
                     LIMIT 1";

    $approved_result = pg_query_params(
        $conn,
        $approved_sql,
        [$item_id]
    );

    if (!$approved_result) {
        pg_query($conn, "ROLLBACK");
        echo "Error checking approved claims.";
        exit;
    }

    if (pg_num_rows($approved_result) > 0) {
        pg_query($conn, "ROLLBACK");
        echo "This item has already been claimed and approved.";
        exit;
    }

    // Check this user's latest claim
    $check_sql = "SELECT id, status
                  FROM claims
                  WHERE item_id = $1
                  AND user_id = $2
                  ORDER BY created_at DESC, id DESC
                  LIMIT 1";

    $check_result = pg_query_params(
        $conn,
        $check_sql,
        [$item_id, $user_id]
    );

    if (!$check_result) {
        pg_query($conn, "ROLLBACK");
        echo "Error checking previous claim.";
        exit;
    }

    $previous_claim = pg_fetch_assoc($check_result);

    if ($previous_claim) {

        $status = $previous_claim["status"];

        if ($status == "Pending") {
            pg_query($conn, "ROLLBACK");
            echo "You already have a pending claim for this item.";
            exit;
        }

        if ($status == "Approved") {
            pg_query($conn, "ROLLBACK");
            echo "Your claim for this item has already been approved.";
            exit;
        }

        // Delete previous Rejected claims for this user and item
        if ($status == "Rejected") {

            $delete_sql = "DELETE FROM claims
                           WHERE item_id = $1
                           AND user_id = $2
                           AND status = 'Rejected'";

            $delete_result = pg_query_params(
                $conn,
                $delete_sql,
                [$item_id, $user_id]
            );

            if (!$delete_result) {
                pg_query($conn, "ROLLBACK");
                echo "Could not remove previous rejected claim.";
                exit;
            }
        }
    }

    // Insert the new claim with the exact Lost report ID
    $insert_sql = "INSERT INTO claims
                   (item_id, user_id, lost_item_id, claim_message, status)
                   VALUES ($1, $2, $3, $4, 'Pending')";

    $insert_result = pg_query_params(
        $conn,
        $insert_sql,
        [
            $item_id,
            $user_id,
            $lost_item_id,
            $claim_message
        ]
    );

    if (!$insert_result) {
        pg_query($conn, "ROLLBACK");
        echo "Claim submission failed.";
        exit;
    }

    if (!pg_query($conn, "COMMIT")) {
        pg_query($conn, "ROLLBACK");
        echo "Claim submission failed.";
        exit;
    }

    echo "Claim submitted successfully.";
} else {

    // GET - Return all claims
    $sql = "SELECT *
            FROM claims
            ORDER BY created_at DESC";

    $result = pg_query($conn, $sql);

    if (!$result) {
        header("Content-Type: application/json");
        echo json_encode([]);
        exit;
    }

    $claims = [];

    while ($row = pg_fetch_assoc($result)) {
        $claims[] = $row;
    }

    header("Content-Type: application/json");

    echo json_encode($claims);
}

