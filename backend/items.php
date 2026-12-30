<?php

header("Access-Control-Allow-Origin: https://landfwebsite.vercel.app");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER["REQUEST_METHOD"] == "OPTIONS") {
    http_response_code(200);
    exit;
}

include "db.php";

// JSON response function
function sendResponse($success, $message, $statusCode = 200)
{
    http_response_code($statusCode);
    header("Content-Type: application/json");

    echo json_encode([
        "success" => $success,
        "message" => $message
    ]);

    exit;
}

// Upload image to Cloudinary
function uploadImageToCloudinary($file)
{
    $cloudName = getenv("CLOUDINARY_CLOUD_NAME");
    $uploadPreset = getenv("CLOUDINARY_UPLOAD_PRESET");

    if (!$cloudName || !$uploadPreset) {
        return [
            "success" => false,
            "message" => "Cloudinary configuration is missing."
        ];
    }

    if ($file["error"] !== UPLOAD_ERR_OK) {
        return [
            "success" => false,
            "message" => "Image upload failed."
        ];
    }

    $extension = strtolower(
        pathinfo($file["name"], PATHINFO_EXTENSION)
    );

    $allowedExtensions = ["jpg", "jpeg", "png", "gif", "webp"];

    if (!in_array($extension, $allowedExtensions)) {
        return [
            "success" => false,
            "message" => "Invalid image format."
        ];
    }

    $mimeType = mime_content_type($file["tmp_name"]);

    $allowedMimeTypes = [
        "image/jpeg",
        "image/png",
        "image/gif",
        "image/webp"
    ];

    if (!in_array($mimeType, $allowedMimeTypes)) {
        return [
            "success" => false,
            "message" => "Invalid image file."
        ];
    }

    $url = "https://api.cloudinary.com/v1_1/" .
        $cloudName . "/image/upload";

    $postData = [
        "file" => new CURLFile(
            $file["tmp_name"],
            $mimeType,
            basename($file["name"])
        ),
        "upload_preset" => $uploadPreset
    ];

    $ch = curl_init();

    curl_setopt($ch, CURLOPT_URL, $url);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, $postData);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 60);

    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $curlError = curl_error($ch);

    curl_close($ch);

    if ($response === false) {
        error_log("Cloudinary connection error: " . $curlError);

        return [
            "success" => false,
            "message" => "Unable to connect to image storage."
        ];
    }

    $result = json_decode($response, true);

    if (
        $httpCode < 200 ||
        $httpCode >= 300 ||
        empty($result["secure_url"])
    ) {
        error_log("Cloudinary upload failed: " . $response);

        return [
            "success" => false,
            "message" => "Unable to save image to Cloudinary."
        ];
    }

    return [
        "success" => true,
        "url" => $result["secure_url"]
    ];
}


// =================================
// POST: ADD OR RESUBMIT ITEM
// =================================

if ($_SERVER["REQUEST_METHOD"] == "POST") {

    $action = $_POST["action"] ?? "add";

    $item_name = trim($_POST["item_name"] ?? "");
    $description = trim($_POST["description"] ?? "");
    $category = trim($_POST["category"] ?? "");
    $location = trim($_POST["location"] ?? "");
    $item_type = trim($_POST["item_type"] ?? "");
    $posted_by = $_POST["posted_by"] ?? "";

    if (
        empty($item_name) ||
        empty($description) ||
        empty($category) ||
        empty($location) ||
        empty($posted_by)
    ) {
        sendResponse(false, "Please fill in all required details.", 400);
    }


    // =================================
    // RESUBMIT REJECTED LOST ITEM
    // =================================

    if ($action == "resubmit") {

        $item_id = $_POST["item_id"] ?? "";

        if (empty($item_id)) {
            sendResponse(false, "Item ID is missing.", 400);
        }

        $checkSql = "SELECT image
                     FROM items
                     WHERE id = $1
                     AND posted_by = $2
                     AND item_type = 'Lost'
                     AND verification_status = 'Rejected'";

        $checkResult = pg_query_params(
            $conn,
            $checkSql,
            [$item_id, $posted_by]
        );

        if (!$checkResult) {
            sendResponse(false, "Database error while checking item.", 500);
        }

        if (pg_num_rows($checkResult) == 0) {
            sendResponse(false, "Rejected item not found.", 404);
        }

        $oldItem = pg_fetch_assoc($checkResult);

        // Keep old image if no new image is selected
        $image = $oldItem["image"];

        // Upload new image to Cloudinary if selected
        if (
            isset($_FILES["image"]) &&
            $_FILES["image"]["error"] != UPLOAD_ERR_NO_FILE
        ) {

            $uploadResult = uploadImageToCloudinary($_FILES["image"]);

            if (!$uploadResult["success"]) {
                sendResponse(false, $uploadResult["message"], 400);
            }

            $image = $uploadResult["url"];
        }

        $updateSql = "UPDATE items
                      SET item_name = $1,
                          description = $2,
                          category = $3,
                          location = $4,
                          image = $5,
                          verification_status = 'Pending',
                          rejection_reason = NULL
                      WHERE id = $6
                      AND posted_by = $7
                      AND item_type = 'Lost'
                      AND verification_status = 'Rejected'";

        $updateResult = pg_query_params(
            $conn,
            $updateSql,
            [
                $item_name,
                $description,
                $category,
                $location,
                $image,
                $item_id,
                $posted_by
            ]
        );

        if (!$updateResult) {
            sendResponse(false, "Database error while resubmitting item.", 500);
        }

        if (pg_affected_rows($updateResult) > 0) {
            sendResponse(
                true,
                "Item resubmitted successfully. Waiting for admin verification."
            );
        } else {
            sendResponse(false, "Item could not be resubmitted.", 500);
        }
    }


    // =================================
    // NORMAL ADD LOST OR FOUND ITEM
    // =================================

    $image = null;

    if (
        isset($_FILES["image"]) &&
        $_FILES["image"]["error"] != UPLOAD_ERR_NO_FILE
    ) {

        $uploadResult = uploadImageToCloudinary($_FILES["image"]);

        if (!$uploadResult["success"]) {
            sendResponse(false, $uploadResult["message"], 400);
        }

        $image = $uploadResult["url"];
    }

    $sql = "INSERT INTO items
            (
                item_name,
                description,
                category,
                location,
                item_type,
                image,
                posted_by
            )
            VALUES
            ($1, $2, $3, $4, $5, $6, $7)";

    $result = pg_query_params(
        $conn,
        $sql,
        [
            $item_name,
            $description,
            $category,
            $location,
            $item_type,
            $image,
            $posted_by
        ]
    );

    if ($result) {
        echo "Item added successfully";
    } else {
        http_response_code(500);
        echo "Item could not be added";
    }

    exit;
}


// =================================
// GET ALL ITEMS WITH USER NAME
// =================================

if ($_SERVER["REQUEST_METHOD"] == "GET") {

    $sql = "SELECT
                items.*,
                users.name AS user_name
            FROM items
            LEFT JOIN users
                ON items.posted_by = users.id
            ORDER BY items.created_at DESC";

    $result = pg_query($conn, $sql);

    if (!$result) {
        sendResponse(false, "Unable to fetch items.", 500);
    }

    $items = [];

    while ($row = pg_fetch_assoc($result)) {
        $items[] = $row;
    }

    header("Content-Type: application/json");

    echo json_encode($items);

    exit;
}
