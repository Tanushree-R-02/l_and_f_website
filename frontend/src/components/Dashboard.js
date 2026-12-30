
import { IMAGE_BASE } from "../config";

import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

function Dashboard() {
    const [items, setItems] = useState([]);

    const userName =
        localStorage.getItem("user_name") || "Student";

    const userId = localStorage.getItem("user_id");

    const navigate = useNavigate();

    const getItems = useCallback(async () => {
        try {
            const response = await axios.get(
                "https://l-and-f-website.onrender.com/items.php"
            );

            const claimsResponse = await axios.get(
                "https://l-and-f-website.onrender.com/claims.php"
            );

            const allItems = response.data;
            const allClaims = claimsResponse.data;

            setItems(allItems);

            // Get the logged-in user's lost items
            const myLostItems = allItems.filter(
                item =>
                    item.item_type === "Lost" &&
                    item.posted_by &&
                    item.posted_by.toString() === userId
            );

            // Get approved claims
            const approvedClaims = allClaims.filter(
                claim =>
                    claim.status &&
                    claim.status.toLowerCase() === "approved"
            );

            // Get found items that are not already approved
            const foundItems = allItems.filter(
                item =>
                    item.item_type === "Found" &&
                    !approvedClaims.some(
                        claim =>
                            claim.item_id &&
                            claim.item_id.toString() ===
                            item.id.toString()
                    )
            );

            // Check whether a match exists
            let matchFound = false;

            myLostItems.forEach(lost => {
                foundItems.forEach(found => {
                    const lostName = lost.item_name
                        .trim()
                        .toLowerCase();

                    const foundName = found.item_name
                        .trim()
                        .toLowerCase();

                    if (lostName === foundName) {
                        matchFound = true;
                    }
                });
            });

            // Show alert if a possible match exists
            if (matchFound) {
                alert(
                    "Possible Match Found!\n\n" +
                    "Your lost item has a match.\n" +
                    "Please check My Matches and state your claim."
                );
            }

        } catch (error) {
            console.log(error);
        }
    }, [userId]);

    useEffect(() => {
        getItems();
    }, [getItems]);

    const lostCount = items.filter(
        item => item.item_type === "Lost"
    ).length;

    const foundCount = items.filter(
        item => item.item_type === "Found"
    ).length;

    // Handle both Cloudinary URLs and old local image paths
    const getImageUrl = (image) => {
        if (!image || image.trim() === "") {
            return "";
        }

        if (
            image.startsWith("http://") ||
            image.startsWith("https://")
        ) {
            return image;
        }

        return IMAGE_BASE + image;
    };

    return (
        <div className="page">

            {/* DASHBOARD HEADER */}
            <div className="dashboard-header">
                <div>
                    <p className="small-title">
                        STELLA MARIS COLLEGE
                    </p>

                    <h1>
                        Welcome, {userName}
                    </h1>

                    <p>
                        Manage your lost and found activities
                        from here.
                    </p>
                </div>
            </div>

            {/* DASHBOARD COUNTS */}
            <div className="dashboard-stats">

                <div className="stat-card">
                    <span>Lost Items</span>
                    <strong>{lostCount}</strong>
                </div>

                <div className="stat-card">
                    <span>Found Items</span>
                    <strong>{foundCount}</strong>
                </div>

                <div className="stat-card">
                    <span>Total Items</span>
                    <strong>{items.length}</strong>
                </div>

            </div>

            {/* QUICK ACTIONS */}
            <div className="quick-section">

                <h2>Quick Actions</h2>

                <div className="quick-actions">

                    <Link to="/report">
                        <strong>Report Lost Item</strong>
                        <span>
                            Tell us what you lost →
                        </span>
                    </Link>

                    <Link to="/found">
                        <strong>Report Found Item</strong>
                        <span>
                            Help return an item →
                        </span>
                    </Link>

                    <Link to="/browse">
                        <strong>Browse Items</strong>
                        <span>
                            Search lost and found items →
                        </span>
                    </Link>

                </div>
            </div>

            {/* RECENT 3 ITEMS */}
            <div className="recent-section">

                <div className="section-heading">

                    <h2>Recent Items</h2>

                    <Link to="/browse">
                        View All
                    </Link>

                </div>

                <div className="recent-items">

                    {items.slice(0, 3).map(item => (

                        <div
                            className="recent-item"
                            key={item.id}
                        >

                            <div className="recent-image">

                                {item.image &&
                                    item.image.trim() !== "" ? (

                                    <img
                                        src={getImageUrl(item.image)}
                                        alt={item.item_name}
                                        onError={(e) => {
                                            e.target.style.display = "none";
                                        }}
                                    />

                                ) : (

                                    <div className="no-recent-image">
                                        No Image
                                    </div>

                                )}

                            </div>

                            <div className="recent-details">

                                <div className="recent-title-row">

                                    <h3>
                                        {item.item_name}
                                    </h3>

                                    <span
                                        className={
                                            item.item_type === "Lost"
                                                ? "type-badge lost-badge"
                                                : "type-badge found-badge"
                                        }
                                    >
                                        {item.item_type}
                                    </span>

                                </div>

                                <p>
                                    <strong>
                                        Category:
                                    </strong>{" "}
                                    {item.category}
                                </p>

                                <p>
                                    <strong>
                                        Location:
                                    </strong>{" "}
                                    {item.location}
                                </p>

                                <p className="recent-description">
                                    <strong>
                                        Description:
                                    </strong>{" "}
                                    {item.description ||
                                        "No description provided."}
                                </p>

                                <p>
                                    <strong>
                                        Date Reported:
                                    </strong>{" "}

                                    {item.created_at
                                        ? new Date(
                                            item.created_at
                                        ).toLocaleDateString()
                                        : "-"}
                                </p>

                                <button
                                    className="primary-button recent-view-button"
                                    onClick={() =>
                                        navigate(
                                            "/item/" +
                                            item.id
                                        )
                                    }
                                >
                                    View Details
                                </button>

                            </div>

                        </div>

                    ))}

                    {items.length === 0 && (

                        <div className="empty-box">

                            <h3>
                                No recent items
                            </h3>

                            <p>
                                Newly reported items will
                                appear here.
                            </p>

                        </div>

                    )}

                </div>
            </div>

        </div>
    );
}

export default Dashboard;
