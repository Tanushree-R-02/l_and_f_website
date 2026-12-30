
import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function MyMatches() {

    const [matches, setMatches] = useState([]);
    const [rejectedItems, setRejectedItems] = useState([]);

    const navigate = useNavigate();

    const userId = localStorage.getItem("user_id");

    const getMatches = useCallback(async () => {

        try {

            const response = await axios.get(
                "https://l-and-f-website.onrender.com/items.php"
            );

            const allItems = Array.isArray(response.data)
                ? response.data
                : [];

            const myLostItems = allItems.filter(item =>

                item.item_type &&
                item.item_type.toLowerCase() === "lost" &&
                String(item.posted_by) === String(userId)

            );

            const rejected = myLostItems.filter(item =>

                item.verification_status &&
                item.verification_status.toLowerCase() === "rejected"

            );

            setRejectedItems(rejected);

            // REMOVE REJECTED REPORTS FROM MATCHING

            const activeLostItems = myLostItems.filter(item =>

                !item.verification_status ||
                item.verification_status.toLowerCase() !== "rejected"

            );

            // GET FOUND ITEMS REPORTED BY OTHER USERS

            const foundItems = allItems.filter(item =>

                item.item_type &&
                item.item_type.toLowerCase() === "found" &&
                String(item.posted_by) !== String(userId)

            );

            // MATCH LOST AND FOUND ITEMS

            const result = [];

            activeLostItems.forEach(lost => {

                foundItems.forEach(found => {

                    const lostName = (lost.item_name || "")
                        .trim()
                        .toLowerCase();

                    const foundName = (found.item_name || "")
                        .trim()
                        .toLowerCase();

                    if (
                        lostName !== "" &&
                        lostName === foundName
                    ) {

                        result.push({
                            lost: lost,
                            found: found
                        });

                    }

                });

            });

            setMatches(result);

        } catch (error) {

            console.log("Error loading matches:", error);

            setMatches([]);
            setRejectedItems([]);

        }

    }, [userId]);

    useEffect(() => {
        getMatches();
    }, [getMatches]);

    return (

        <div className="page">

            {/* PAGE HEADER */}

            <div className="page-header">

                <p className="small-title">
                    POSSIBLE MATCHES
                </p>

                <h1>
                    My Matches
                </h1>

                <p>
                    Found items matching your reported lost items.
                </p>

            </div>

            {/* REJECTED LOST REPORTS */}

            {rejectedItems.length > 0 && (

                <div className="rejected-section">

                    <h2>
                        Rejected Lost Reports
                    </h2>

                    <p>
                        Your reports that need correction are shown below.
                    </p>

                    {rejectedItems.map(item => (

                        <div
                            className="match-card rejected-report-card"
                            key={item.id}
                        >

                            <div>

                                <span className="match-label">
                                    YOUR LOST ITEM
                                </span>

                                <h2>
                                    {item.item_name}
                                </h2>

                                <p>
                                    <strong>Category:</strong>{" "}
                                    {item.category || "-"}
                                </p>

                                <p>
                                    <strong>Location:</strong>{" "}
                                    {item.location || "-"}
                                </p>

                                {/* REJECTION STATUS */}

                                <div className="rejection-status">

                                    <span className="status rejected">
                                        {item.verification_status}
                                    </span>

                                </div>

                                {/* ADMIN REJECTION REASON */}

                                <div className="rejection-reason-box">

                                    <h3>
                                        Admin's Rejection Reason
                                    </h3>

                                    <p>
                                        {item.rejection_reason &&
                                            item.rejection_reason.trim() !== ""
                                            ? item.rejection_reason
                                            : "No rejection reason was provided."}
                                    </p>

                                </div>

                                {/* EDIT AND RESUBMIT */}

                                <button
                                    className="primary-button"
                                    onClick={() =>
                                        navigate("/resubmit/" + item.id)
                                    }
                                >
                                    Edit and Resubmit
                                </button>

                            </div>

                        </div>

                    ))}

                </div>

            )}

            {/* MATCH LIST */}

            <div className="match-list">

                {matches.length === 0 ? (

                    <div className="empty-box">

                        <h3>
                            No matches found
                        </h3>

                        <p>
                            New possible matches will appear here.
                        </p>

                    </div>

                ) : (

                    matches.map((match, index) => (

                        <div
                            className="match-card"
                            key={index}
                        >

                            {/* YOUR LOST ITEM */}

                            <div>

                                <span className="match-label">
                                    Your Lost Item
                                </span>

                                <h2>
                                    {match.lost.item_name}
                                </h2>

                                <p>
                                    Category: {match.lost.category}
                                </p>

                            </div>

                            <div className="match-arrow">
                                →
                            </div>

                            {/* POSSIBLE FOUND ITEM */}

                            <div>

                                <span className="match-label">
                                    Possible Found Item
                                </span>

                                <h2>
                                    {match.found.item_name}
                                </h2>

                                <p>
                                    Location: {match.found.location}
                                </p>

                                <button
                                    className="primary-button"
                                    onClick={() =>
                                        navigate("/item/" + match.found.id)
                                    }
                                >
                                    View Details
                                </button>

                            </div>

                        </div>

                    ))

                )}

            </div>

        </div>

    );

}

export default MyMatches;

