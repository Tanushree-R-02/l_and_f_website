
<?php

include "db.php";

header("Access-Control-Allow-Origin: https://landfwebsite.vercel.app");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER["REQUEST_METHOD"] == "OPTIONS") {
    http_response_code(200);
    exit;
}

// Function to return JSON response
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

// ================================
// POST: ADD OR RESUBMIT ITEM
// ================================

if ($_SERVER["REQUEST_METHOD"] == "POST") {

    $action = $_POST["action"] ?? "add";

    $item_name = trim($_POST["item_name"] ?? "");
    $description = trim($_POST["description"] ?? "");
    $category = trim($_POST["category"] ?? "");
    $location = trim($_POST["location"] ?? "");
    $item_type = trim($_POST["item_type"] ?? "");
    $posted_by = $_POST["posted_by"] ?? "";

    // Check required details
    if (
        empty($item_name) ||
        empty($description) ||
        empty($category) ||
        empty($location) ||
        empty($posted_by)
    ) {
        sendResponse(false, "Please fill in all required details.", 400);
    }

    // Create uploads folder if it does not exist
    $uploadFolder = __DIR__ . "/uploads/";

    if (!is_dir($uploadFolder)) {
        mkdir($uploadFolder, 0777, true);
    }

    // =================================
    // RESUBMIT REJECTED LOST ITEM
    // =================================

    if ($action == "resubmit") {

        $item_id = $_POST["item_id"] ?? "";

        if (empty($item_id)) {
            sendResponse(false, "Item ID is missing.", 400);
        }

        // Check whether this rejected item belongs to the user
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

        // Keep the old image if no new image is uploaded
        $image = $oldItem["image"];

        // Upload new image if selected
        if (
            isset($_FILES["image"]) &&
            $_FILES["image"]["error"] != UPLOAD_ERR_NO_FILE
        ) {

            if ($_FILES["image"]["error"] != UPLOAD_ERR_OK) {
                sendResponse(false, "Image upload failed.", 400);
            }

            $originalName = basename($_FILES["image"]["name"]);

            $extension = strtolower(
                pathinfo($originalName, PATHINFO_EXTENSION)
            );

            $allowedExtensions = ["jpg", "jpeg", "png", "gif", "webp"];

            if (!in_array($extension, $allowedExtensions)) {
                sendResponse(false, "Invalid image format.", 400);
            }

            $newFileName = time() . "_" . uniqid() . "." . $extension;

            $filePath = $uploadFolder . $newFileName;

            if (
                move_uploaded_file(
                    $_FILES["image"]["tmp_name"],
                    $filePath
                )
            ) {
                $image = "uploads/" . $newFileName;
            } else {
                sendResponse(false, "Unable to save uploaded image.", 500);
            }
        }

        // Update the SAME item record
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
            sendResponse(true, "Item resubmitted successfully. Waiting for admin verification.");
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

        if ($_FILES["image"]["error"] != UPLOAD_ERR_OK) {
            http_response_code(400);
            echo "Image upload failed";
            exit;
        }

        $originalName = basename($_FILES["image"]["name"]);

        $extension = strtolower(
            pathinfo($originalName, PATHINFO_EXTENSION)
        );

        $allowedExtensions = ["jpg", "jpeg", "png", "gif", "webp"];

        if (!in_array($extension, $allowedExtensions)) {
            http_response_code(400);
            echo "Invalid image format";
            exit;
        }

        $newFileName = time() . "_" . uniqid() . "." . $extension;

        $filePath = $uploadFolder . $newFileName;

        if (
            move_uploaded_file(
                $_FILES["image"]["tmp_name"],
                $filePath
            )
        ) {
            $image = "uploads/" . $newFileName;
        } else {
            http_response_code(500);
            echo "Unable to upload image";
            exit;
        }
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

?>

