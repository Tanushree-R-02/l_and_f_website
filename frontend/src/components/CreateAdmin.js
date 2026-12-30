
import React, { useState } from "react";
import axios from "axios";
import "../Admin.css";

function CreateAdmin() {

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");

    const createAdmin = async (e) => {

        e.preventDefault();

        if (
            name.trim() === "" ||
            email.trim() === "" ||
            password.trim() === ""
        ) {
            setMessage("Please fill all fields.");
            return;
        }

        try {

            const response = await axios.post(
                "https://l-and-f-website.onrender.com/create_admin.php",
                {
                    name: name,
                    email: email,
                    password: password
                },
                {
                    headers: {
                        "Content-Type": "application/json"
                    }
                }
            );

            console.log("Create Admin Response:", response.data);

            if (response.data.success) {

                setMessage(
                    "New admin created successfully."
                );

                setName("");
                setEmail("");
                setPassword("");

            } else {

                setMessage(
                    response.data.message ||
                    "Unable to create admin."
                );
            }

        } catch (error) {

            console.log("Create admin error:", error);

            if (error.response && error.response.data) {

                setMessage(
                    error.response.data.message ||
                    "Unable to create admin."
                );

            } else {

                setMessage(
                    "Unable to connect to the server."
                );
            }
        }
    };


    return (

        <div className="admin-page">

            <h1>Create New Admin</h1>

            <p className="admin-page-subtitle">
                Create a new administrator account.
            </p>


            <div className="create-admin-box">

                <form
                    onSubmit={createAdmin}
                    className="create-admin-form"
                >

                    <div className="create-admin-field">

                        <label>
                            Admin Name
                        </label>

                        <input
                            type="text"
                            value={name}
                            onChange={(e) =>
                                setName(e.target.value)
                            }
                            placeholder="Enter admin name"
                        />

                    </div>


                    <div className="create-admin-field">

                        <label>
                            Email Address
                        </label>

                        <input
                            type="email"
                            value={email}
                            onChange={(e) =>
                                setEmail(e.target.value)
                            }
                            placeholder="Enter email address"
                        />

                    </div>


                    <div className="create-admin-field">

                        <label>
                            Password
                        </label>

                        <input
                            type="password"
                            value={password}
                            onChange={(e) =>
                                setPassword(e.target.value)
                            }
                            placeholder="Enter password"
                        />

                    </div>


                    <button
                        type="submit"
                        className="create-admin-btn"
                    >
                        Create Admin
                    </button>

                </form>


                {message && (
                    <p className="create-admin-message">
                        {message}
                    </p>
                )}

            </div>

        </div>
    );
}

export default CreateAdmin;

