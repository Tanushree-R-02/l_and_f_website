import React, { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

function Register() {

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const navigate = useNavigate();

    const registerUser = async (e) => {

        e.preventDefault();

        const formData = new URLSearchParams();

        formData.append("name", name);
        formData.append("email", email);
        formData.append("password", password);

        try {

            const response = await axios.post(
                "https://l-and-f-website.onrender.com/register.php",
                formData,
                {
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded"
                    }
                }
            );

            if (response.data.success) {
                alert(response.data.message);
                navigate("/login");
            } else {
                alert(response.data.message);
            }

        } catch (error) {

            console.log(error);
            alert("Registration failed. Please try again.");

        }
    };

    return (

        <div className="auth-page">

            <div className="auth-box">

                <div className="auth-left">

                    <h1>Stella Maris</h1>

                    <h2>
                        Join the
                        <br />
                        Campus Community
                    </h2>

                    <p>
                        Create your student account to report
                        and find lost belongings.
                    </p>

                    <Link to="/">
                        ← Back to Home
                    </Link>

                </div>

                <div className="auth-right">

                    <h2>Create Account</h2>

                    <p className="auth-subtitle">
                        Register as a student
                    </p>

                    <form onSubmit={registerUser}>

                        <label>Full Name</label>

                        <input
                            type="text"
                            placeholder="Enter your name"
                            value={name}
                            onChange={(e) =>
                                setName(e.target.value)
                            }
                            required
                        />

                        <label>Email</label>

                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) =>
                                setEmail(e.target.value)
                            }
                            required
                        />

                        <label>Password</label>

                        <input
                            type="password"
                            placeholder="Create a password"
                            value={password}
                            onChange={(e) =>
                                setPassword(e.target.value)
                            }
                            required
                        />

                        <button
                            type="submit"
                            className="auth-submit"
                        >
                            Create Account
                        </button>

                    </form>

                    <p className="auth-bottom">

                        Already have an account?

                        <Link to="/login">
                            Login
                        </Link>

                    </p>

                </div>

            </div>

        </div>
    );
}

export default Register;
