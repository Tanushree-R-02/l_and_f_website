
import { IMAGE_BASE } from "../config";

import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";

function MyClaims() {

    const [claims, setClaims] = useState([]);
    const [items, setItems] = useState([]);

    const userId = localStorage.getItem("user_id");

    const getData = useCallback(async () => {

        try {

            const claimsResponse = await axios.get(
                "https://l-and-f-website.onrender.com/claims.php"
            );

            const itemsResponse = await axios.get(
                "https://l-and-f-website.onrender.com/items.php"
            );

            const allClaims = Array.isArray(claimsResponse.data)
                ? claimsResponse.data
                : [];

            const allItems = Array.isArray(itemsResponse.data)
                ? itemsResponse.data
                : [];

            const myClaims = [];

            allClaims.forEach((claim) => {

                // Only logged-in user's claims
                if (
                    String(claim.user_id) !== String(userId)
                ) {
                    return;
                }

                // Find the Found item
                const foundItem = allItems.find(
                    (item) =>
                        String(item.id) === String(claim.item_id)
                );

                if (!foundItem) {
                    return;
                }

                // Do not show own Found items
                if (
                    String(foundItem.posted_by) === String(userId)
                ) {
                    return;
                }

                // Only Found items
                if (
                    !foundItem.item_type ||
                    foundItem.item_type.toLowerCase() !== "found"
                ) {
                    return;
                }

                // Check duplicate claims
                const existingClaim = myClaims.find(
                    (existing) =>
                        String(existing.item_id) ===
                        String(claim.item_id)
                );

                if (!existingClaim) {

                    myClaims.push(claim);

                } else {

                    // Keep latest claim
                    if (
                        new Date(claim.created_at) >
                        new Date(existingClaim.created_at)
                    ) {

                        const index =
                            myClaims.indexOf(existingClaim);

                        myClaims[index] = claim;
                    }
                }

            });

            setClaims(myClaims);
            setItems(allItems);

        } catch (error) {

            console.log("Error loading claims:", error);

        }

    }, [userId]);

    useEffect(() => {
        getData();
    }, [getData]);


    // Find item using ID
    const getItem = (id) => {

        return items.find(
            (item) =>
                String(item.id) === String(id)
        );

    };


    // Find exact Lost report connected to this claim
    const getMyLostReport = (claim) => {

        if (!claim || !claim.lost_item_id) {
            return null;
        }

        return items.find(
            (item) =>
                String(item.id) === String(claim.lost_item_id) &&
                String(item.posted_by) === String(userId) &&
                item.item_type &&
                item.item_type.toLowerCase() === "lost"
        ) || null;

    };


    return (

        <div className="page">

            {/* PAGE HEADER */}

            <div className="page-header">

                <p className="small-title">
                    MY ACTIVITY
                </p>

                <h1>
                    My Claims
                </h1>

                <p>
                    View the claims you have submitted
                    for found items.
                </p>

            </div>


            {/* CLAIM LIST */}

            <div className="claim-list">

                {claims.length === 0 ? (

                    <div className="empty-box">

                        <div className="empty-icon">
                            ✓
                        </div>

                        <h3>
                            No claims yet
                        </h3>

                        <p>
                            Items you claim will appear here.
                        </p>

                    </div>

                ) : (

                    claims.map((claim) => {

                        const foundItem =
                            getItem(claim.item_id);

                        const lostItem =
                            getMyLostReport(claim);


                        // Reported by
                        const reporterName =
                            foundItem && foundItem.user_name
                                ? foundItem.user_name
                                : "User";

                        const reporterInitial =
                            reporterName.charAt(0).toUpperCase();


                        return (

                            <div
                                className="claim-card"
                                key={claim.id}
                            >

                                <div className="claim-main">


                                    {/* CLAIMED ITEM */}

                                    <span className="claim-item-label">
                                        CLAIMED ITEM
                                    </span>

                                    <h2>
                                        {foundItem
                                            ? foundItem.item_name
                                            : "Unknown Item"}
                                    </h2>


                                    {/* FOUND ITEM IMAGE */}

                                    <h3>
                                        Found Item Image
                                    </h3>

                                    {foundItem &&
                                        foundItem.image &&
                                        foundItem.image.trim() !== "" ? (

                                        <div className="claim-image">

                                            <img
                                                src={
                                                    IMAGE_BASE +
                                                    foundItem.image
                                                }
                                                alt={foundItem.item_name}
                                            />

                                        </div>

                                    ) : (

                                        <div className="claim-no-image">

                                            <span>
                                                No image provided.
                                            </span>

                                        </div>

                                    )}


                                    {/* FOUND ITEM DETAILS */}

                                    <h3>
                                        Found Item Details
                                    </h3>

                                    <p>
                                        <strong>Description:</strong>{" "}
                                        {foundItem
                                            ? foundItem.description
                                            : "-"}
                                    </p>

                                    <p>
                                        <strong>Category:</strong>{" "}
                                        {foundItem
                                            ? foundItem.category
                                            : "-"}
                                    </p>

                                    <p>
                                        <strong>Found Location:</strong>{" "}
                                        {foundItem
                                            ? foundItem.location
                                            : "-"}
                                    </p>

                                    <p>
                                        <strong>Found Date:</strong>{" "}
                                        {foundItem && foundItem.created_at
                                            ? new Date(
                                                foundItem.created_at
                                            ).toLocaleDateString()
                                            : "-"}
                                    </p>


                                    {/* REPORTED BY */}

                                    <div className="reported-user">

                                        <div className="user-avatar">
                                            {reporterInitial}
                                        </div>

                                        <div className="user-details">

                                            <span className="reported-label">
                                                Reported by
                                            </span>

                                            <strong>
                                                {reporterName}
                                            </strong>

                                        </div>

                                    </div>


                                    {/* YOUR LOST REPORT */}

                                    <div className="my-lost-report">

                                        <h3>
                                            Your Lost Report
                                        </h3>

                                        {lostItem ? (

                                            <>

                                                <h3>
                                                    Lost Item Image
                                                </h3>

                                                {lostItem.image &&
                                                    lostItem.image.trim() !== "" ? (

                                                    <div className="claim-image">

                                                        <img
                                                            src={
                                                                IMAGE_BASE +
                                                                lostItem.image
                                                            }
                                                            alt={lostItem.item_name}
                                                        />

                                                    </div>

                                                ) : (

                                                    <div className="claim-no-image">

                                                        <span>
                                                            No lost item image provided.
                                                        </span>

                                                    </div>

                                                )}


                                                <p>
                                                    <strong>Description:</strong>{" "}
                                                    {lostItem.description}
                                                </p>

                                                <p>
                                                    <strong>Category:</strong>{" "}
                                                    {lostItem.category}
                                                </p>

                                                <p>
                                                    <strong>Lost Location:</strong>{" "}
                                                    {lostItem.location}
                                                </p>

                                                <p>
                                                    <strong>Lost Date:</strong>{" "}
                                                    {lostItem.created_at
                                                        ? new Date(
                                                            lostItem.created_at
                                                        ).toLocaleDateString()
                                                        : "-"}
                                                </p>

                                            </>

                                        ) : (

                                            <p>
                                                No previous lost report was found.
                                            </p>

                                        )}

                                    </div>


                                    {/* YOUR CLAIM JUSTIFICATION */}

                                    <div className="claim-justification-card">

                                        <div className="justification-heading">

                                            <h3>
                                                Your Claim Justification
                                            </h3>

                                            <span>
                                                Submitted by you
                                            </span>

                                        </div>

                                        <div className="justification-content">

                                            <p>
                                                {claim.claim_message &&
                                                    claim.claim_message.trim() !== ""
                                                    ? claim.claim_message
                                                    : "No justification provided."}
                                            </p>

                                        </div>

                                    </div>


                                    {/* SUBMITTED DATE */}

                                    <small>
                                        Submitted:{" "}
                                        {claim.created_at
                                            ? new Date(
                                                claim.created_at
                                            ).toLocaleDateString()
                                            : "-"}
                                    </small>

                                </div>


                                {/* CLAIM STATUS */}

                                <span
                                    className={
                                        claim.status === "Approved"
                                            ? "status approved"
                                            : claim.status === "Rejected"
                                                ? "status rejected"
                                                : "status pending"
                                    }
                                >

                                    {claim.status || "Pending"}

                                </span>

                            </div>

                        );

                    })

                )}

            </div>

        </div>

    );

}

export default MyClaims;

