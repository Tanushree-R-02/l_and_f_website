import React from "react";
import { Link } from "react-router-dom";

function Home() {

    return (

        <div className="home-page">

            <nav className="home-navbar">

                <div className="home-brand">

                    <h2>
                        Stella Maris
                    </h2>

                    <span>
                        Lost & Found Connect
                    </span>

                </div>


                <div className="home-links">

                    <Link to="/">
                        Home
                    </Link>

                    <Link to="/about">
                        About
                    </Link>

                    <Link to="/contact">
                        Contact
                    </Link>

                    <Link
                        to="/login"
                        className="home-login"
                    >
                        Login
                    </Link>

                    <Link
                        to="/register"
                        className="home-register"
                    >
                        Register
                    </Link>

                </div>

            </nav>


            <section className="home-hero">

                {/* COLLEGE LOGO */}

                <div className="home-college-logo">

                    <img
                        src={process.env.PUBLIC_URL + "/stella-logo.png"}
                        alt="Stella Maris College Logo"
                    />

                </div>


                <p className="college-label">
                    STELLA MARIS COLLEGE COMMUNITY
                </p>

                <h1>
                    Lost something on campus?
                </h1>

                <h2>
                    Let's help you find it.
                </h2>

                <p>
                    Report lost belongings, share found items
                    and reconnect people with what matters
                    to them.
                </p>


                <div className="hero-buttons">

                    <Link to="/login">
                        Report an Item
                    </Link>

                    <Link to="/about">
                        Learn more about our SMC innovation
                    </Link>

                </div>

            </section>


            <section className="home-cards">

                <Link
                    to="/login"
                    className="home-option-card"
                >

                    <div className="option-icon lost">
                        L
                    </div>

                    <h2>
                        Report Lost Item
                    </h2>

                    <p>
                        Lost your ID card, notebook, keys or
                        something else on campus?
                    </p>

                    <span>
                        Report Lost Item →
                    </span>

                </Link>


                <Link
                    to="/login"
                    className="home-option-card"
                >

                    <div className="option-icon found">
                        F
                    </div>

                    <h2>
                        Report Found Item
                    </h2>

                    <p>
                        Found something that belongs to another
                        student? Help return it to the owner.
                    </p>

                    <span>
                        Report Found Item →
                    </span>

                </Link>

            </section>


            <section className="home-message">

                <h2>
                    A connected campus.
                </h2>

                <p>
                    A little help goes a long way.
                </p>

            </section>

        </div>
    );
}

export default Home;