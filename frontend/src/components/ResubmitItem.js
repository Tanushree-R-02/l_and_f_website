
import { IMAGE_BASE } from "../config";
import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";

function ResubmitItem() {

    const { id } = useParams();
    const navigate = useNavigate();

    const userId = localStorage.getItem("user_id");

    const [itemName, setItemName] = useState("");
    const [description, setDescription] = useState("");
    const [category, setCategory] = useState("");
    const [location, setLocation] = useState("");
    const [image, setImage] = useState(null);
    const [oldImage, setOldImage] = useState("");

    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");

    const loadItem = useCallback(async () => {

        try {

            const response = await axios.get(
                "https://l-and-f-website.onrender.com/items.php"
            );

            const allItems = Array.isArray(response.data)
                ? response.data
                : [];

            const foundItem = allItems.find(item =>
                String(item.id) === String(id) &&
                String(item.posted_by) === String(userId) &&
                item.item_type === "Lost" &&
                item.verification_status === "Rejected"
            );

            if (!foundItem) {
                setMessage("Rejected item not found.");
                setLoading(false);
                return;
            }

            setItemName(foundItem.item_name || "");
            setDescription(foundItem.description || "");
            setCategory(foundItem.category || "");
            setLocation(foundItem.location || "");
            setOldImage(foundItem.image || "");

            setLoading(false);

        } catch (error) {

            console.log(error);
            setMessage("Unable to load item details.");
            setLoading(false);

        }

    }, [id, userId]);

    useEffect(() => {
        loadItem();
    }, [loadItem]);

    const handleSubmit = async (e) => {

        e.preventDefault();

        if (!itemName.trim() || !description.trim() ||
            !category || !location.trim()) {

            alert("Please fill all the fields.");
            return;
        }

        try {

            const formData = new FormData();

            formData.append("action", "resubmit");
            formData.append("item_id", id);
            formData.append("posted_by", userId);
            formData.append("item_name", itemName);
            formData.append("description", description);
            formData.append("category", category);
            formData.append("location", location);

            if (image) {
                formData.append("image", image);
            }

            await axios.post(
                "https://l-and-f-website.onrender.com/items.php",
                formData
            );

            alert("Your item has been resubmitted successfully!");

            navigate("/matches");

        } catch (error) {

            console.log(error);
            alert("Unable to resubmit item. Please try again.");

        }

    };

    if (loading) {
        return <div className="resubmit-container">
            Loading item details...
        </div>;
    }

    if (message) {
        return <div className="resubmit-container">
            <h2>{message}</h2>
            <button onClick={() => navigate("/matches")}>
                Back to My Matches
            </button>
        </div>;
    }

    return (

        <div className="resubmit-container">

            <div className="resubmit-card">

                <h1>Edit and Resubmit</h1>

                <p>
                    Correct the details according to the admin's feedback
                    and submit your lost item report again.
                </p>

                <form onSubmit={handleSubmit}>

                    <label>Item Name</label>

                    <input
                        type="text"
                        value={itemName}
                        onChange={e => setItemName(e.target.value)}
                        required
                    />

                    <label>Description</label>

                    <textarea
                        value={description}
                        onChange={e => setDescription(e.target.value)}
                        rows="5"
                        required
                    />

                    <label>Category</label>

                    <select
                        value={category}
                        onChange={e => setCategory(e.target.value)}
                        required
                    >
                        <option value="">Select Category</option>
                        <option value="Electronics">Electronics</option>
                        <option value="Books">Books</option>
                        <option value="Accessories">Accessories</option>
                        <option value="Clothing">Clothing</option>
                        <option value="Others">Others</option>
                    </select>

                    <label>Location</label>

                    <input
                        type="text"
                        value={location}
                        onChange={e => setLocation(e.target.value)}
                        required
                    />

                    <label>Current Image</label>

                    {oldImage && (
                        <img
                            src={IMAGE_BASE + oldImage}
                            alt="Current item"
                            className="resubmit-image"
                        />
                    )}

                    <label>Upload New Image (Optional)</label>

                    <input
                        type="file"
                        accept="image/*"
                        onChange={e => setImage(e.target.files[0])}
                    />

                    <div className="resubmit-buttons">

                        <button type="submit" className="resubmit-submit">
                            Submit Again
                        </button>

                        <button
                            type="button"
                            className="resubmit-cancel"
                            onClick={() => navigate("/matches")}
                        >
                            Cancel
                        </button>

                    </div>

                </form>

            </div>

        </div>

    );

}

export default ResubmitItem;

