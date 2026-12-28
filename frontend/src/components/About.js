import React from "react";
import { Link } from "react-router-dom";
import "../App.css";

function About() {
    return (
        <div className="about-page">

            {/* NAVBAR */}
            <nav className="info-navbar">

                <div className="info-brand">

                    <h2>Stella Maris </h2>

                    <span>Lost & Found Connect</span>

                </div>

                <div className="info-links">

                    <Link to="/">
                        Home
                    </Link>

                    <Link to="/about" className="active">
                        About
                    </Link>

                    <Link to="/contact">
                        Contact
                    </Link>

                    <Link
                        to="/login"
                        className="info-login"
                    >
                        Login
                    </Link>

                    <Link
                        to="/register"
                        className="info-register"
                    >
                        Register
                    </Link>

                </div>

            </nav>

            {/* HERO */}

            <section className="about-hero">

                <div className="about-hero-content">



                    <h1>
                        Stella Maris

                        Lost & Found Connect
                    </h1>

                    <h2>
                        Making campus lost and found simple.
                    </h2>


                    <h3>Tanushree R</h3>

                    <p>
                        BCA – Computer Applications
                    </p>


                </div>

            </section>


            {/* CONTENT */}

            <section className="about-content-section">

                <div className="about-info-card">

                    <h2>About the System</h2>

                    <p>
                        Students can report lost or found items with
                        details such as item name, category, description
                        and location.
                    </p>

                    <p>
                        The system allows students to browse reported
                        items and identify items that may belong to them.
                    </p>

                    <p>
                        Users can also submit claims for items they
                        believe belong to them.
                    </p>
                    <p>
                        Admin monitors all users he can block a user if he thinks it is a fraud account.He is the person who can approve or reject the claim.
                    </p>

                </div>


                <div className="about-info-card">

                    <h2>Our Purpose</h2>

                    <p>
                        The main purpose of this system is to make the
                        lost and found process easier, organized and
                        convenient for students.Instead of sending photos of lost items in whatsapp.
                    </p>

                    <p>
                        The previous way is very hard some pictures can not been deleiverd to that intentend person .since in group we have many meassage this may be lost.
                    </p>


                    <p>
                        Here the students can monitor and get their lost items in a easier way.
                    </p>
                </div>

            </section>


            {/* FOOTER */}



        </div>
    );
}

export default About;
