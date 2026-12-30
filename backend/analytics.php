<?php

include "db.php";

header("Access-Control-Allow-Origin: https://landfwebsite.vercel.app");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER["REQUEST_METHOD"] == "OPTIONS") {
    exit;
}

/* =========================
   TOTAL LOST ITEMS
   ========================= */

$lostSql = "
    SELECT COUNT(*) AS total
    FROM items
    WHERE item_type = 'Lost'
";

$lostResult = pg_query($conn, $lostSql);
$lostRow = pg_fetch_assoc($lostResult);

$lostItems = (int)$lostRow["total"];


/* =========================
   TOTAL FOUND ITEMS
   ========================= */

$foundSql = "
    SELECT COUNT(*) AS total
    FROM items
    WHERE item_type = 'Found'
";

$foundResult = pg_query($conn, $foundSql);
$foundRow = pg_fetch_assoc($foundResult);

$foundItems = (int)$foundRow["total"];


/* =========================
   TOTAL CLAIMS
   ========================= */

$claimsSql = "
    SELECT COUNT(*) AS total
    FROM claims
";

$claimsResult = pg_query($conn, $claimsSql);
$claimsRow = pg_fetch_assoc($claimsResult);

$totalClaims = (int)$claimsRow["total"];


/* =========================
   APPROVED CLAIMS
   ========================= */

$approvedSql = "
    SELECT COUNT(*) AS total
    FROM claims
    WHERE status = 'Approved'
";

$approvedResult = pg_query($conn, $approvedSql);
$approvedRow = pg_fetch_assoc($approvedResult);

$approvedClaims = (int)$approvedRow["total"];


/* =========================
   ITEM PERCENTAGES
   ========================= */

$totalItems = $lostItems + $foundItems;

if ($totalItems > 0) {

    $lostPercentage = round(($lostItems / $totalItems) * 100, 1);

    $foundPercentage = round(($foundItems / $totalItems) * 100, 1);
} else {

    $lostPercentage = 0;
    $foundPercentage = 0;
}


/* =========================
   APPROVED CLAIM PERCENTAGE
   ========================= */

if ($totalClaims > 0) {

    $approvedPercentage = round(
        ($approvedClaims / $totalClaims) * 100,
        1
    );
} else {

    $approvedPercentage = 0;
}


/* =========================
   MOST LOST CATEGORY
   ========================= */

$categorySql = "
    SELECT category, COUNT(*) AS total
    FROM items
    WHERE item_type = 'Lost'
    GROUP BY category
    ORDER BY total DESC
    LIMIT 1
";

$categoryResult = pg_query($conn, $categorySql);

$mostLostCategory = "No data";

if ($categoryResult && pg_num_rows($categoryResult) > 0) {

    $categoryRow = pg_fetch_assoc($categoryResult);

    $mostLostCategory = $categoryRow["category"];
}


/* =========================
   HIGHEST REPORT LOCATION
   ========================= */

$locationSql = "
    SELECT location, COUNT(*) AS total
    FROM items
    GROUP BY location
    ORDER BY total DESC
    LIMIT 1
";

$locationResult = pg_query($conn, $locationSql);

$topLocation = "No data";

if ($locationResult && pg_num_rows($locationResult) > 0) {

    $locationRow = pg_fetch_assoc($locationResult);

    $topLocation = $locationRow["location"];
}


/* =========================
   MOST CLAIMED CATEGORY
   ========================= */

$claimCategorySql = "
    SELECT items.category, COUNT(claims.id) AS total
    FROM claims
    INNER JOIN items
        ON claims.item_id = items.id
    GROUP BY items.category
    ORDER BY total DESC
    LIMIT 1
";

$claimCategoryResult = pg_query($conn, $claimCategorySql);

$mostClaimedCategory = "No data";

if (
    $claimCategoryResult &&
    pg_num_rows($claimCategoryResult) > 0
) {

    $claimCategoryRow = pg_fetch_assoc($claimCategoryResult);

    $mostClaimedCategory = $claimCategoryRow["category"];
}


/* =========================
   RESPONSE
   ========================= */

echo json_encode([

    "success" => true,

    "lost_items" => $lostItems,

    "found_items" => $foundItems,

    "total_items" => $totalItems,

    "total_claims" => $totalClaims,

    "approved_claims" => $approvedClaims,

    "lost_percentage" => $lostPercentage,

    "found_percentage" => $foundPercentage,

    "approved_percentage" => $approvedPercentage,

    "insights" => [

        "most_lost_category" => $mostLostCategory,

        "top_location" => $topLocation,

        "most_claimed_category" => $mostClaimedCategory

    ]

]);

