<?php

include "db.php";

header("Access-Control-Allow-Origin: https://landfwebsite.vercel.app");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER["REQUEST_METHOD"] == "OPTIONS") {
    exit;
}


// GET ALL CLAIMS
if ($_SERVER["REQUEST_METHOD"] == "GET") {

    $sql = "
        SELECT
            claims.id,
            claims.item_id,
            claims.user_id,
            claims.lost_item_id,
            claims.claim_message,
            claims.status,
            claims.created_at,

            claimant.name AS claimant_name,
            claimant.email AS claimant_email,

            items.item_name,
            items.description,
            items.category,
            items.location,
            items.item_type,
            items.image,

            reporter.name AS reporter_name,
            reporter.email AS reporter_email,

            lost_item.image AS lost_item_image,

            CASE
                WHEN LOWER(TRIM(COALESCE(lost_item.verification_status, '')))
                     = 'verified'
                THEN 'Verified'
                ELSE 'Pending'
            END AS lost_item_status

        FROM claims

        LEFT JOIN users AS claimant
            ON claims.user_id = claimant.id

        LEFT JOIN items
            ON claims.item_id = items.id

        LEFT JOIN users AS reporter
            ON items.posted_by = reporter.id

        LEFT JOIN items AS lost_item
            ON claims.lost_item_id = lost_item.id
            AND lost_item.posted_by = claims.user_id
            AND LOWER(TRIM(lost_item.item_type)) = 'lost'

        ORDER BY claims.created_at DESC
    ";

    $result = pg_query($conn, $sql);

    if (!$result) {
        echo json_encode([
            "success" => false,
            "message" => pg_last_error($conn)
        ]);
        exit;
    }

    $claims = [];

    while ($row = pg_fetch_assoc($result)) {
        $claims[] = $row;
    }

    echo json_encode($claims);
    exit;
}


// APPROVE / REJECT CLAIM
if ($_SERVER["REQUEST_METHOD"] == "POST") {

    $data = json_decode(
        file_get_contents("php://input"),
        true
    );

    $claim_id = $data["claim_id"] ?? "";
    $status = $data["status"] ?? "";

    if (!ctype_digit((string)$claim_id)) {
        echo json_encode([
            "success" => false,
            "message" => "Valid claim ID is required."
        ]);
        exit;
    }

    if (
        $status !== "Approved" &&
        $status !== "Rejected"
    ) {
        echo json_encode([
            "success" => false,
            "message" => "Invalid claim status."
        ]);
        exit;
    }


    // START TRANSACTION
    if (!pg_query($conn, "BEGIN")) {
        echo json_encode([
            "success" => false,
            "message" => "Could not start transaction."
        ]);
        exit;
    }


    // GET THE CLAIMED FOUND ITEM ID
    $itemSql = "
        SELECT item_id
        FROM claims
        WHERE id = $1
    ";

    $itemResult = pg_query_params(
        $conn,
        $itemSql,
        [$claim_id]
    );

    if (
        !$itemResult ||
        pg_num_rows($itemResult) == 0
    ) {
        pg_query($conn, "ROLLBACK");

        echo json_encode([
            "success" => false,
            "message" => "Claim not found."
        ]);
        exit;
    }

    $itemData = pg_fetch_assoc($itemResult);
    $item_id = $itemData["item_id"];


    // LOCK THE FOUND ITEM
    // This prevents simultaneous approvals for the same item.
    $lockSql = "
        SELECT id
        FROM items
        WHERE id = $1
        AND LOWER(TRIM(item_type)) = 'found'
        FOR UPDATE
    ";

    $lockResult = pg_query_params(
        $conn,
        $lockSql,
        [$item_id]
    );

    if (
        !$lockResult ||
        pg_num_rows($lockResult) == 0
    ) {
        pg_query($conn, "ROLLBACK");

        echo json_encode([
            "success" => false,
            "message" => "Found item not found."
        ]);
        exit;
    }


    // GET CLAIM DETAILS AFTER LOCKING THE FOUND ITEM
    $claimSql = "
        SELECT
            claims.id,
            claims.user_id,
            claims.lost_item_id,
            claims.status,
            items.item_name,
            items.category
        FROM claims

        INNER JOIN items
            ON claims.item_id = items.id

        WHERE claims.id = $1
        FOR UPDATE OF claims
    ";

    $claimResult = pg_query_params(
        $conn,
        $claimSql,
        [$claim_id]
    );

    if (
        !$claimResult ||
        pg_num_rows($claimResult) == 0
    ) {
        pg_query($conn, "ROLLBACK");

        echo json_encode([
            "success" => false,
            "message" => "Claim not found."
        ]);
        exit;
    }

    $claim = pg_fetch_assoc($claimResult);


    // ONLY PENDING CLAIMS CAN BE PROCESSED
    if (trim($claim["status"]) !== "Pending") {

        pg_query($conn, "ROLLBACK");

        echo json_encode([
            "success" => false,
            "message" => "This claim has already been processed."
        ]);

        exit;
    }


    // APPROVAL CHECKS
    if ($status === "Approved") {

        // CHECK WHETHER ANOTHER CLAIM IS ALREADY APPROVED
        $approvedSql = "
            SELECT id
            FROM claims
            WHERE item_id = $1
            AND status = 'Approved'
            LIMIT 1
        ";

        $approvedResult = pg_query_params(
            $conn,
            $approvedSql,
            [$item_id]
        );

        if (!$approvedResult) {
            pg_query($conn, "ROLLBACK");

            echo json_encode([
                "success" => false,
                "message" => "Error checking approved claims."
            ]);
            exit;
        }

        if (pg_num_rows($approvedResult) > 0) {
            pg_query($conn, "ROLLBACK");

            echo json_encode([
                "success" => false,
                "message" => "Another student's claim for this item has already been approved."
            ]);
            exit;
        }


        // CHECK THE EXACT LOST REPORT LINKED TO THIS CLAIM
        $lostSql = "
            SELECT id
            FROM items
            WHERE id = $1
            AND posted_by = $2
            AND LOWER(TRIM(item_type)) = 'lost'
            AND LOWER(TRIM(verification_status)) = 'verified'
            AND LOWER(TRIM(item_name)) = LOWER(TRIM($3))
            AND LOWER(TRIM(category)) = LOWER(TRIM($4))
        ";

        $lostResult = pg_query_params(
            $conn,
            $lostSql,
            [
                $claim["lost_item_id"],
                $claim["user_id"],
                $claim["item_name"],
                $claim["category"]
            ]
        );

        if (
            !$lostResult ||
            pg_num_rows($lostResult) == 0
        ) {

            pg_query($conn, "ROLLBACK");

            echo json_encode([
                "success" => false,
                "message" => "Cannot approve this claim because the linked Lost report does not belong to this student or is not Verified."
            ]);

            exit;
        }
    }


    // UPDATE CLAIM STATUS
    $updateSql = "
        UPDATE claims
        SET status = $1
        WHERE id = $2
        AND status = 'Pending'
    ";

    $updateResult = pg_query_params(
        $conn,
        $updateSql,
        [
            $status,
            $claim_id
        ]
    );

    if (!$updateResult || pg_affected_rows($updateResult) != 1) {

        pg_query($conn, "ROLLBACK");

        echo json_encode([
            "success" => false,
            "message" => "Unable to update claim."
        ]);

        exit;
    }


    // COMMIT TRANSACTION
    if (!pg_query($conn, "COMMIT")) {

        pg_query($conn, "ROLLBACK");

        echo json_encode([
            "success" => false,
            "message" => "Could not save claim status."
        ]);

        exit;
    }

    echo json_encode([
        "success" => true,
        "message" => "Claim marked as " . $status
    ]);

    exit;
}


// INVALID REQUEST
echo json_encode([
    "success" => false,
    "message" => "Invalid request."
]);

