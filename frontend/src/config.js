// The demo build (REACT_APP_DEMO=true) runs without PHP or a database.
export const DEMO = process.env.REACT_APP_DEMO === "true";
export const IMAGE_BASE = DEMO ? "" : "https://l-and-f-website.onrender.com/";

