
import { IMAGE_BASE } from "../config";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function BrowseItems() {
    const [items, setItems] = useState([]);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");
    const [type, setType] = useState("All");

    const navigate = useNavigate();

    useEffect(() => {
        getItems();
    }, []);

    const getItems = async () => {
        try {
            const response = await axios.get(
                "https://l-and-f-website.onrender.com/items.php"
            );

            setItems(response.data);
        } catch (error) {
            console.log(error);
        }
    };

    // Handle Cloudinary URLs and old local image paths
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

    const filteredItems = items.filter((item) => {
        const text = search.toLowerCase();

        const searchMatch =
            (item.item_name || "").toLowerCase().includes(text) ||
            (item.description || "").toLowerCase().includes(text) ||
            (item.location || "").toLowerCase().includes(text);

        const categoryMatch =
            category === "All" ||
            item.category === category;

        const typeMatch =
            type === "All" ||
            item.item_type === type;

        return searchMatch && categoryMatch && typeMatch;
    });

    return (
        <div className="page">

            <div className="page-header">
                <div>
                    <p className="small-title">
                        CAMPUS LISTINGS
                    </p>

                    <h1>
                        Browse Items
                    </h1>

                    <p>
                        Search through reported lost and
                        found items.
                    </p>
                </div>
            </div>

            <div className="filter-box">

                <input
                    type="text"
                    placeholder="Search items..."
                    value={search}
                    onChange={(e) =>
                        setSearch(e.target.value)
                    }
                />

                <select
                    value={category}
                    onChange={(e) =>
                        setCategory(e.target.value)
                    }
                >
                    <option>All</option>
                    <option>Electronics</option>
                    <option>Wallet</option>
                    <option>Documents</option>
                    <option>Accessories</option>
                    <option>Others</option>
                </select>

                <select
                    value={type}
                    onChange={(e) =>
                        setType(e.target.value)
                    }
                >
                    <option>All</option>
                    <option>Lost</option>
                    <option>Found</option>
                </select>

            </div>

            <div className="items-grid">

                {filteredItems.length === 0 ? (

                    <div className="empty-box">

                        <h3>
                            No items found
                        </h3>

                        <p>
                            Try changing your search or filters.
                        </p>

                    </div>

                ) : (

                    filteredItems.map((item) => (

                        <div
                            className="listing-card"
                            key={item.id}
                        >

                            {/* ITEM IMAGE */}

                            <div className="listing-image">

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

                                    <div className="no-listing-image">
                                        No Image
                                    </div>

                                )}

                            </div>

                            {/* ITEM TYPE */}

                            <div className="listing-top">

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

                            {/* ITEM NAME */}

                            <h2>
                                {item.item_name}
                            </h2>

                            {/* DESCRIPTION */}

                            <p className="listing-description">
                                {item.description ||
                                    "No description provided."}
                            </p>

                            {/* ITEM INFORMATION */}

                            <div className="listing-info">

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

                                <p>
                                    <strong>
                                        Date Reported:
                                    </strong>{" "}
                                    {item.created_at
                                        ? new Date(
                                            item.created_at
                                        ).toLocaleDateString()
                                        : "-"
                                    }
                                </p>

                            </div>

                            {/* REPORTED BY */}

                            <div className="reported-user">

                                <div className="user-avatar">

                                    {(item.user_name ||
                                        item.name ||
                                        "U")
                                        .charAt(0)
                                        .toUpperCase()}

                                </div>

                                <div className="user-details">

                                    <span className="reported-label">
                                        Reported by
                                    </span>

                                    <strong>
                                        {item.user_name ||
                                            item.name ||
                                            "User"}
                                    </strong>

                                </div>

                            </div>

                            {/* VIEW DETAILS */}

                            <button
                                onClick={() =>
                                    navigate(
                                        `/item/${item.id}`
                                    )
                                }
                            >
                                View Details
                            </button>

                        </div>

                    ))

                )}

            </div>

        </div>
    );
}

export default BrowseItems;
