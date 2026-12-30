
import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function FoundItem() {

    const navigate = useNavigate();

    const [itemName, setItemName] = useState("");
    const [description, setDescription] = useState("");
    const [category, setCategory] = useState("");
    const [location, setLocation] = useState("");
    const [image, setImage] = useState(null);

    const userId =
        localStorage.getItem("user_id");


    const submitFoundItem = async (e) => {

        e.preventDefault();


        if (!userId) {

            alert("Please login first");

            navigate("/login");

            return;

        }


        const formData = new FormData();


        formData.append(
            "item_name",
            itemName
        );

        formData.append(
            "description",
            description
        );

        formData.append(
            "category",
            category
        );

        formData.append(
            "location",
            location
        );

        formData.append(
            "item_type",
            "Found"
        );

        formData.append(
            "posted_by",
            userId
        );


        /* IMAGE */

        if (image !== null) {

            formData.append(
                "image",
                image
            );

        }


        try {

            const response = await axios.post(
                "https://l-and-f-website.onrender.com/items.php",
                formData
            );


            alert(response.data);


            setItemName("");
            setDescription("");
            setCategory("");
            setLocation("");
            setImage(null);


            navigate("/browse");


        } catch (error) {

            console.log(error);

            alert(
                "Unable to report found item"
            );

        }

    };


    return (

        <div className="page">

            <div className="page-header">

                <p className="small-title">
                    REPORT FOUND ITEM
                </p>

                <h1>
                    Found Something?
                </h1>

                <p>
                    Report the item so the owner
                    can find it.
                </p>

            </div>


            <div className="form-card">

                <form
                    onSubmit={submitFoundItem}
                >

                    <label>
                        Item Name
                    </label>

                    <input
                        type="text"
                        placeholder="Example: Black Wallet"
                        value={itemName}
                        onChange={(e) =>
                            setItemName(e.target.value)
                        }
                        required
                    />


                    <label>
                        Category
                    </label>

                    <select
                        value={category}
                        onChange={(e) =>
                            setCategory(e.target.value)
                        }
                        required
                    >

                        <option value="">
                            Select category
                        </option>

                        <option value="Electronics">
                            Electronics
                        </option>

                        <option value="Books">
                            Books
                        </option>

                        <option value="Wallet">
                            Wallet
                        </option>

                        <option value="ID Card">
                            ID Card
                        </option>

                        <option value="Keys">
                            Keys
                        </option>

                        <option value="Accessories">
                            Accessories
                        </option>

                        <option value="Other">
                            Other
                        </option>

                    </select>


                    <label>
                        Found Location
                    </label>

                    <input
                        type="text"
                        placeholder="Example: Library"
                        value={location}
                        onChange={(e) =>
                            setLocation(e.target.value)
                        }
                        required
                    />


                    <label>
                        Description
                    </label>

                    <textarea
                        rows="5"
                        placeholder="Describe the item..."
                        value={description}
                        onChange={(e) =>
                            setDescription(e.target.value)
                        }
                        required
                    />


                    <label>
                        Item Image
                    </label>

                    <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {

                            const selectedImage =
                                e.target.files[0];

                            setImage(selectedImage);

                        }}
                    />


                    <button
                        type="submit"
                        className="primary-button"
                    >
                        Report Found Item
                    </button>

                </form>

            </div>

        </div>
    );
}

export default FoundItem;


