// Stands in for the PHP API in the demo. Data stays in the visitor's browser.
const KEY = "lf_demo_db_v1";

function seed() {
    const now = Date.now();
    const at = (h) => new Date(now - h * 3600000).toISOString();
    const user = (id, name, email, password, role = "user") =>
        ({ id: String(id), name, email, password, role, status: "Active" });
    const item = (id, item_name, description, category, location, item_type, posted_by, pic, verification_status = "Pending") =>
        ({ id: String(id), item_name, description, category, location, item_type, posted_by: String(posted_by),
           image: `demo/${pic}.png`, verification_status, rejection_reason: null, created_at: at(10 - id) });
    return {
        users: [
            user(1, "Demo Admin", "admin@example.com", "demo-admin", "admin"),
            user(2, "Asha", "student@example.com", "demo"),
            user(3, "Meera", "meera@example.com", "demo"),
        ],
        items: [
            item(1, "Brown Wallet", "Leather wallet with a button clasp", "Wallet", "Library", "Lost", 2, "wallet", "Verified"),
            item(2, "Brown Wallet", "Found on a reading table", "Wallet", "Library", "Found", 3, "wallet"),
            item(3, "Key Ring", "Two keys on a gold ring", "Keys", "Canteen", "Found", 3, "keys"),
            item(4, "Blue Notebook", "Blue cover with a white label", "Books", "Main Block", "Lost", 3, "book"),
            item(5, "Smart Watch", "Black strap, teal screen", "Electronics", "Auditorium", "Found", 2, "watch"),
        ],
        claims: [],
    };
}

const load = () => {
    try { return JSON.parse(localStorage.getItem(KEY)) || seed(); } catch (e) { return seed(); }
};
const save = (db) => localStorage.setItem(KEY, JSON.stringify(db));
const nextId = (rows) => String(rows.reduce((m, r) => Math.max(m, Number(r.id)), 0) + 1);
const norm = (s) => (s || "").trim().toLowerCase();
const newestFirst = (rows) => [...rows].sort((a, b) => b.created_at.localeCompare(a.created_at));
const ok = (message) => ({ success: true, message });
const fail = (message) => ({ success: false, message });

function readBody(data) {
    if (!data) return {};
    if (typeof FormData !== "undefined" && data instanceof FormData) return Object.fromEntries(data.entries());
    if (data instanceof URLSearchParams) return Object.fromEntries(data.entries());
    if (typeof data === "string") {
        try { return JSON.parse(data); } catch (e) { return Object.fromEntries(new URLSearchParams(data)); }
    }
    return data;
}

// Shrinks an uploaded photo so it fits in browser storage.
function shrink(file) {
    return new Promise((resolve) => {
        if (!file || !file.size) return resolve(null);
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
            const scale = Math.min(1, 500 / Math.max(img.width, img.height));
            const canvas = document.createElement("canvas");
            canvas.width = img.width * scale;
            canvas.height = img.height * scale;
            canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
            URL.revokeObjectURL(url);
            resolve(canvas.toDataURL("image/jpeg", 0.75));
        };
        img.onerror = () => resolve(null);
        img.src = url;
    });
}

const lostMatches = (lost, found, userId) =>
    lost && lost.item_type === "Lost" && lost.posted_by === String(userId) &&
    lost.verification_status === "Verified" &&
    norm(lost.item_name) === norm(found.item_name) && norm(lost.category) === norm(found.category);

async function handle(file, method, body) {
    const image = file === "items.php" && method === "post" ? await shrink(body.image) : null;
    const db = load();
    const userOf = (id) => db.users.find((u) => u.id === String(id)) || {};
    const itemOf = (id) => db.items.find((i) => i.id === String(id));
    const post = method === "post";

    switch (file) {
        case "register.php":
        case "create_admin.php": {
            const admin = file === "create_admin.php";
            if (db.users.some((u) => norm(u.email) === norm(body.email)))
                return admin ? fail("This email already exists.") : "Registration failed";
            db.users.push({ id: nextId(db.users), name: body.name, email: body.email, password: body.password,
                            role: admin ? "admin" : "user", status: "Active" });
            save(db);
            return admin ? ok("New admin created successfully.") : "Registration successful";
        }
        case "login.php": {
            const asAdmin = body.login_type === "admin";
            const u = db.users.find((x) => norm(x.email) === norm(body.email));
            if (!u || u.password !== body.password || (u.role === "admin") !== asAdmin)
                return fail("Invalid email or password.");
            if (u.status === "Blocked") return fail("Your account has been blocked.");
            return { success: true, type: asAdmin ? "admin" : "user", id: u.id, name: u.name,
                     email: u.email, role: u.role, status: u.status };
        }
        case "items.php": {
            if (!post) return newestFirst(db.items).map((i) => ({ ...i, user_name: userOf(i.posted_by).name }));
            const fields = {
                item_name: body.item_name, description: body.description,
                category: body.category, location: body.location,
            };
            if (body.action === "resubmit") {
                const old = itemOf(body.item_id);
                if (!old) return fail("Rejected item not found.");
                Object.assign(old, fields, { image: image || old.image, verification_status: "Pending", rejection_reason: null });
                save(db);
                return ok("Item resubmitted successfully.");
            }
            db.items.push({ id: nextId(db.items), ...fields, item_type: body.item_type, posted_by: String(body.posted_by),
                            image, verification_status: "Pending", rejection_reason: null, created_at: new Date().toISOString() });
            save(db);
            return "Item added successfully";
        }
        case "item_verification.php": {
            if (!post) {
                return newestFirst(db.items.filter((i) => i.item_type === "Lost")).map((i) => ({
                    ...i, posted_by_name: userOf(i.posted_by).name, posted_by_email: userOf(i.posted_by).email }));
            }
            const i = itemOf(body.item_id);
            if (!i) return fail("Unable to update item.");
            i.verification_status = body.status;
            i.rejection_reason = body.status === "Rejected" ? body.rejection_reason : null;
            save(db);
            return ok("Item marked as " + body.status);
        }
        case "claims.php": {
            if (!post) return newestFirst(db.claims);
            const found = itemOf(body.item_id);
            if (!found || !lostMatches(itemOf(body.lost_item_id), found, body.user_id))
                return "Your selected Lost report is not verified or does not belong to you.";
            if (db.claims.some((c) => c.item_id === found.id && c.status === "Approved"))
                return "This item has already been claimed and approved.";
            const mine = db.claims.filter((c) => c.item_id === found.id && c.user_id === String(body.user_id));
            if (mine.some((c) => c.status === "Pending")) return "You already have a pending claim for this item.";
            db.claims = db.claims.filter((c) => !mine.includes(c));
            db.claims.push({ id: nextId(db.claims), item_id: found.id, user_id: String(body.user_id),
                             lost_item_id: String(body.lost_item_id), claim_message: body.claim_message,
                             status: "Pending", created_at: new Date().toISOString() });
            save(db);
            return "Claim submitted successfully.";
        }
        case "claims_admin.php": {
            if (!post) {
                return newestFirst(db.claims).map((c) => {
                    const found = itemOf(c.item_id) || {};
                    const lost = itemOf(c.lost_item_id) || {};
                    const claimant = userOf(c.user_id);
                    const reporter = userOf(found.posted_by);
                    return { ...c, claimant_name: claimant.name, claimant_email: claimant.email,
                             item_name: found.item_name, description: found.description, category: found.category,
                             location: found.location, item_type: found.item_type, image: found.image,
                             reporter_name: reporter.name, reporter_email: reporter.email,
                             lost_item_image: lost.image,
                             lost_item_status: lost.verification_status === "Verified" ? "Verified" : "Pending" };
                });
            }
            const c = db.claims.find((x) => x.id === String(body.claim_id));
            if (!c || c.status !== "Pending") return fail("This claim has already been processed.");
            if (body.status === "Approved" && db.claims.some((x) => x.item_id === c.item_id && x.status === "Approved"))
                return fail("Another student's claim for this item has already been approved.");
            c.status = body.status;
            save(db);
            return ok("Claim marked as " + body.status);
        }
        case "users.php": {
            if (!post) return [...db.users].reverse().map(({ password, ...u }) => u);
            const u = userOf(body.user_id);
            if (!u.id || u.role === "admin") return fail("Admin accounts cannot be blocked.");
            u.status = body.status;
            save(db);
            return ok("User status updated successfully");
        }
        case "analytics.php": {
            const lost = db.items.filter((i) => i.item_type === "Lost");
            const found = db.items.filter((i) => i.item_type === "Found");
            const approved = db.claims.filter((c) => c.status === "Approved").length;
            const pct = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : 0);
            const top = (values) => {
                const n = {};
                values.filter(Boolean).forEach((v) => { n[v] = (n[v] || 0) + 1; });
                return Object.keys(n).sort((a, b) => n[b] - n[a])[0] || "No data";
            };
            return {
                success: true, lost_items: lost.length, found_items: found.length, total_items: db.items.length,
                total_claims: db.claims.length, approved_claims: approved,
                lost_percentage: pct(lost.length, db.items.length), found_percentage: pct(found.length, db.items.length),
                approved_percentage: pct(approved, db.claims.length),
                insights: {
                    most_lost_category: top(lost.map((i) => i.category)),
                    top_location: top(db.items.map((i) => i.location)),
                    most_claimed_category: top(db.claims.map((c) => (itemOf(c.item_id) || {}).category)),
                },
            };
        }
        default:
            return fail("Not available in the demo.");
    }
}

export function installDemo(axios) {
    axios.defaults.adapter = async (config) => {
        const file = config.url.split("/").pop().split("?")[0];
        const data = await handle(file, config.method, readBody(config.data));
        return { data, status: 200, statusText: "OK", headers: {}, config, request: {} };
    };

    const note = document.createElement("div");
    note.textContent = "Demo: don't enter real details. Student: student@example.com / demo · Admin: admin@example.com / demo-admin";
    note.style.cssText = "position:fixed;bottom:0;left:0;right:0;z-index:99999;background:#1f2a44;color:#fff;font:13px sans-serif;text-align:center;padding:8px";
    document.body.appendChild(note);
    document.body.style.paddingBottom = "40px";
}
