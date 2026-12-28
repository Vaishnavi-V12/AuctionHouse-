
const auctions = [
    {
        id: 1,
        name: "The Blue Hour",
        artist: "Original Oil Painting",
        category: "Art",
        price: 48500,
        image: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=800",
        end: Date.now() + 7200000,
        history: []
    },
    {
        id: 2,
        name: "Classic Timepiece",
        artist: "Vintage Luxury Watch",
        category: "Jewellery",
        price: 72500,
        image: "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=800",
        end: Date.now() + 15000000,
        history: []
    },
    {
        id: 3,
        name: "Ceramic Masterpiece",
        artist: "Antique Sculptural Art",
        category: "Antiques",
        price: 18900,
        image: "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=800",
        end: Date.now() + 43000000,
        history: []
    },
    {
        id: 4,
        name: "Rare First Edition",
        artist: "Vintage Collectible Book",
        category: "Antiques",
        price: 12600,
        image: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800",
        end: Date.now() + 86000000,
        history: []
    },
    {
        id: 5,
        name: "Golden Pendant",
        artist: "Fine Jewellery Collection",
        category: "Jewellery",
        price: 31500,
        image: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=800",
        end: Date.now() + 108000000,
        history: []
    },
    {
        id: 6,
        name: "The Grand Tour",
        artist: "Classic Luxury Automobile",
        category: "Luxury",
        price: 245000,
        image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800",
        end: Date.now() + 172000000,
        history: []
    }
];

let watchlist = JSON.parse(localStorage.getItem("watchlist")) || [];
let currentUser = JSON.parse(localStorage.getItem("auctionUser")) || null;
let myBids = JSON.parse(localStorage.getItem("myBids")) || [];
let sellerListings =
    JSON.parse(localStorage.getItem("sellerListings")) || [];

let soldItems =
    JSON.parse(localStorage.getItem("soldItems")) || [];

function saveSellerData() {
    localStorage.setItem("sellerListings", JSON.stringify(sellerListings));
    localStorage.setItem("soldItems", JSON.stringify(soldItems));
}

function getAllAuctions() {
    return [
        ...auctions, 
        ...sellerListings.filter(item => !item.sold)
    ];
}
const grid = document.getElementById("auctionGrid");
const modal = document.getElementById("modal");
const modalContent = document.getElementById("modalContent");

function money(amount) {
    return "₹" + Number(amount).toLocaleString("en-IN");
}

function saveData() {
    localStorage.setItem("watchlist", JSON.stringify(watchlist));
    localStorage.setItem("auctionUser", JSON.stringify(currentUser));
    localStorage.setItem("myBids", JSON.stringify(myBids));
}

function showToast(message) {
    const toast = document.getElementById("toast");

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(window.toastTimer);

    window.toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

function updateWatchCount() {
    document.getElementById("watchCount").textContent =
        watchlist.length;
}

function getCountdown(end) {
    const remaining = Math.max(0, end - Date.now());

    const hours = Math.floor(remaining / 3600000);
    const minutes = Math.floor((remaining % 3600000) / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);

    if (remaining === 0) return "Ended";

    return `${hours}h ${minutes}m ${seconds}s`;
}

// DISPLAY AUCTIONS

function displayAuctions() {
    const search = document.getElementById("searchInput")
        .value.toLowerCase();

    const category = document.getElementById("categoryFilter").value;
    const sort = document.getElementById("sortFilter").value;

    let filtered = getAllAuctions().filter(item => {
        const matchesSearch =
            `${item.name} ${item.artist} ${item.category}`
            .toLowerCase().includes(search);

        const matchesCategory =
            category === "All" || item.category === category;

        return matchesSearch && matchesCategory;
    });

    if (sort === "low") {
        filtered.sort((a, b) => a.price - b.price);
    } else if (sort === "high") {
        filtered.sort((a, b) => b.price - a.price);
    } else if (sort === "ending") {
        filtered.sort((a, b) => a.end - b.end);
    }

    if (filtered.length === 0) {
        grid.innerHTML = `
            <div class="empty">
                <h3>No auctions found</h3>
                <p>Try searching for another item.</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = filtered.map(item => `
        <article class="auction-card">

            <div class="item-image">
                <img src="${item.image}" alt="${item.name}">

                <span class="item-tag">${item.category}</span>

                <button class="heart ${watchlist.includes(item.id) ? "saved" : ""}"
                    data-watch="${item.id}">
                    ${watchlist.includes(item.id) ? "♥" : "♡"}
                </button>
            </div>

            <div class="item-info">

                <span class="item-category">
                    LOT ${String(item.id).padStart(3, "0")}
                </span>

                <h3>${item.name}</h3>
                <p>${item.artist}</p>

                <div class="item-details">
                    <div>
                        <small>Current Bid</small>
                        <strong>${money(item.price)}</strong>
                    </div>

                    <div class="countdown">
                        <small>Time Remaining</small>
                        <span data-countdown="${item.id}">
                            ${getCountdown(item.end)}
                        </span>
                    </div>
                </div>

                <div class="item-actions">
                    <button class="outline-btn"
                        data-details="${item.id}">
                        View Details
                    </button>

                    <button class="gold-btn"
                        data-bid="${item.id}">
                        Place Bid ↗
                    </button>
                </div>

            </div>
        </article>
    `).join("");
}

// LIVE COUNTDOWN DISPLAY

function updateCountdowns() {
    document.querySelectorAll("[data-countdown]").forEach(element => {
        const id = Number(element.dataset.countdown);
        const item = getAllAuctions().find(a => a.id === id);

        if (item) {
            element.textContent = getCountdown(item.end);
        }
    });
}

setInterval(updateCountdowns, 1000);

// MODAL FUNCTIONS

function openModal(content) {
    modalContent.innerHTML = content;
    modal.classList.add("open");
}

function closeModal() {
    modal.classList.remove("open");
}

document.getElementById("closeModal").addEventListener("click", closeModal);

modal.addEventListener("click", event => {
    if (event.target === modal) closeModal();
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeModal();
});

// LOGIN AND REGISTRATION

function showAuth(type) {
    const isRegister = type === "register";

    openModal(`
        <p class="eyebrow dark">AUCTIONHOUSE MEMBERSHIP</p>

        <h2>${isRegister ? "Create Account" : "Welcome Back"}</h2>

        <p class="intro">
            ${isRegister
                ? "Register to discover and bid on exclusive items."
                : "Sign in to manage your auction activities."}
        </p>

        <form id="authForm">

            ${isRegister ? `
                <label class="form-field">
                    <span>Full Name</span>
                    <input name="name" required placeholder="Enter your name">
                </label>
            ` : ""}

            <label class="form-field">
                <span>Email Address</span>
                <input name="email" type="email" required
                    placeholder="Enter your email">
            </label>

            <label class="form-field">
                <span>Password</span>
                <input name="password" type="password"
                    minlength="4" required placeholder="Enter password">
            </label>

            <button class="gold-btn form-submit">
                ${isRegister ? "Create Account" : "Sign In"} ↗
            </button>

        </form>

        <p class="modal-note">
            ${isRegister
                ? 'Already registered? <a href="#" id="switchAuth">Sign in</a>'
                : 'New member? <a href="#" id="switchAuth">Register here</a>'}
        </p>

        <p class="modal-note">
            Demonstration only: account information is stored in this browser.
        </p>
    `);

    document.getElementById("authForm").addEventListener("submit", event => {
        event.preventDefault();

        const data = Object.fromEntries(new FormData(event.target));

        currentUser = {
            name: data.name || data.email.split("@")[0],
            email: data.email
        };

        saveData();
        updateLoginButton();
        closeModal();

        showToast(isRegister
            ? "Registration successful!"
            : "Welcome back!");
    });

    document.getElementById("switchAuth").addEventListener("click", event => {
        event.preventDefault();
        showAuth(isRegister ? "login" : "register");
    });
}

// BID FUNCTIONALITY


function placeBid(id) {
    const item = getAllAuctions().find(a => a.id === id);

    if (!item) return;

    if (!currentUser) {
        closeModal();
        showAuth("login");
        showToast("Please sign in before bidding.");
        return;
    }

    const minimumBid = item.price + 1000;

    openModal(`
        <p class="eyebrow dark">LOT ${item.id}</p>
        <h2>Place Your Bid</h2>
        <p class="intro">${item.name}</p>

        <div class="bid-summary">
            Current Highest Bid
            <strong>${money(item.price)}</strong>
            Minimum Next Bid: ${money(minimumBid)}
        </div>

        <form id="bidForm">
            <label class="form-field">
                <span>Enter Your Bid Amount (₹)</span>
                <input type="number" name="amount"
                    min="${minimumBid}" step="1000"
                    value="${minimumBid}" required>
            </label>

            <button type="submit" class="gold-btn form-submit">
                Confirm Bid ↗
            </button>
        </form>

        <p class="modal-note">
            This is a simulated bidding system. No actual payment is collected.
        </p>
    `);

    document.getElementById("bidForm").addEventListener("submit", event => {
        event.preventDefault();

        const amount = Number(
            new FormData(event.target).get("amount")
        );

        if (amount < item.price + 1000) {
            showToast("Enter the minimum next bid.");
            return;
        }

        // Update highest bid
        item.price = amount;
        item.highestBidder = currentUser.email;

        const bid = {
            itemId: item.id,
            title: item.name,
            amount: amount,
            bidder: currentUser.email,
            date: new Date().toLocaleString()
        };

        myBids.unshift(bid);

        saveData();
        saveSellerData();

        closeModal();
        displayAuctions();

        showToast("Your bid has been placed successfully!");
    });
}

// AUCTION DETAILS

function showDetails(id) {
   const item = getAllAuctions().find(a => a.id === id);

    openModal(`
        <p class="eyebrow dark">
            LOT ${String(item.id).padStart(3, "0")}
        </p>

        <h2>${item.name}</h2>

        <p class="intro">${item.artist}</p>

        <img src="${item.image}"
            alt="${item.name}"
            style="width:100%;height:190px;object-fit:cover">

        <div class="bid-summary">
            Current Bid
            <strong>${money(item.price)}</strong>
            Category: ${item.category}
        </div>

        <p class="modal-note">
            Explore this unique collection and participate in the auction.
        </p>

        <button class="gold-btn form-submit" id="detailBid">
            Place Your Bid ↗
        </button>

        <h3 style="margin-top:20px;font-family:var(--serif)">
            Bid History
        </h3>

        ${item.history.length
            ? item.history.map(bid => `
                <div class="bid-row">
                    <span>${bid.name}</span>
                    <strong>${money(bid.amount)}</strong>
                </div>
            `).join("")
            : '<p class="modal-note">No bids recorded yet.</p>'}
    `);

    document.getElementById("detailBid").addEventListener("click", () => {
        placeBid(id);
    });
}

// WATCHLIST

function showWatchlist() {
    const items = auctions.filter(item =>
        watchlist.includes(item.id)
    );

    openModal(`
        <p class="eyebrow dark">YOUR SAVED COLLECTION</p>

        <h2>My Watchlist</h2>

        <p class="intro">Your favourite auction items.</p>

        ${items.length
            ? items.map(item => `
                <div class="bid-row">
                    <span>${item.name}</span>
                    <strong>${money(item.price)}</strong>
                </div>
            `).join("")
            : '<p class="modal-note">Your watchlist is empty. Save an item using the heart icon.</p>'}
    `);
}

// USER DASHBOARD


function showDashboard() {
    if (!currentUser) {
        showAuth("login");
        return;
    }

    openModal(`
        <p class="eyebrow dark">MY ACCOUNT</p>
        <h2>Welcome, ${currentUser.name}</h2>
        <p class="intro">${currentUser.email}</p>

        <div class="dashboard-tabs">
            <button class="gold-btn" id="bidderTab">Bidder Dashboard</button>
            <button class="outline-btn" id="sellerTab">Seller Dashboard</button>
        </div>

        <div id="dashboardContent"></div>

        <button class="outline-btn form-submit" id="logoutBtn">
            Sign Out
        </button>
    `);

    document.getElementById("bidderTab").onclick = showBidderDashboard;
    document.getElementById("sellerTab").onclick = showSellerDashboard;

    showBidderDashboard();

    document.getElementById("logoutBtn").onclick = () => {
        currentUser = null;
        saveData();
        updateLoginButton();
        closeModal();
        showToast("Signed out successfully.");
    };
}


// BIDDER DASHBOARD

function showBidderDashboard() {
    const content = document.getElementById("dashboardContent");

    const won = soldItems.filter(item =>
        item.buyer === currentUser.email
    );

    content.innerHTML = `
        <div class="dashboard-stats">
            <div class="stat-card">
                <span>My Bids</span>
                <strong>${myBids.length}</strong>
            </div>

            <div class="stat-card">
                <span>Watchlist</span>
                <strong>${watchlist.length}</strong>
            </div>

            <div class="stat-card">
                <span>Won Items</span>
                <strong>${won.length}</strong>
            </div>
        </div>

        <h3 class="dashboard-heading">My Bid History</h3>

        ${myBids.length
            ? myBids.map(bid => `
                <div class="bid-row">
                    <span>
                        ${bid.title}
                        <small class="dashboard-date">${bid.date}</small>
                    </span>
                    <strong>${money(bid.amount)}</strong>
                </div>
            `).join("")
            : '<p class="modal-note">No bids placed yet.</p>'}

        <h3 class="dashboard-heading">My Watchlist</h3>

        ${watchlist.length
            ? watchlist.map(id => {
                const item = getAllAuctions().find(a => a.id === id);
                return item ? `
                    <div class="bid-row">
                        <span>${item.name}</span>
                        <strong>${money(item.price)}</strong>
                    </div>
                ` : "";
            }).join("")
            : '<p class="modal-note">Your watchlist is empty.</p>'}

        <h3 class="dashboard-heading">Won Items</h3>

        ${won.length
            ? won.map(item => `
                <div class="bid-row">
                    <span>${item.name}</span>
                    <strong>${money(item.price)}</strong>
                </div>
            `).join("")
            : '<p class="modal-note">No won items yet.</p>'}

        <h3 class="dashboard-heading">Payment History</h3>
        <p class="modal-note">
            Demo account: no real payments have been processed.
        </p>
    `;

    document.getElementById("bidderTab").className = "gold-btn";
    document.getElementById("sellerTab").className = "outline-btn";
}


// SELLER DASHBOARD

function showSellerDashboard() {
    const content = document.getElementById("dashboardContent");

     const myListings = sellerListings.filter(
    item => item.seller === currentUser.email
);

const active = myListings.filter(item => !item.sold);
const sold = myListings.filter(item => item.sold);

    const totalValue = sold.reduce(
        (sum, item) => sum + item.price, 0
    );

    content.innerHTML = `
        <div class="dashboard-stats">
            <div class="stat-card">
                <span>Total Listings</span>
                <strong>${myListings.length}</strong>
            </div>

            <div class="stat-card">
                <span>Active Listings</span>
                <strong>${active.length}</strong>
            </div>

            <div class="stat-card">
                <span>Sold Items</span>
                <strong>${sold.length}</strong>
            </div>
        </div>

        <div class="seller-revenue">
            <span>Demo Sales Value</span>
            <strong>${money(totalValue)}</strong>
        </div>

        <h3 class="dashboard-heading">Manage Your Listings</h3>

        <button class="gold-btn form-submit" id="addItemBtn">
            + Add New Auction Item
        </button>

        <div id="sellerItems">
            ${myListings.length
                ? myListings.map(item => `
                    <div class="seller-item">
                        <img src="${item.image}" alt="${item.name}">

                        <div class="seller-item-info">
                            <strong>${item.name}</strong>
                            <span>${money(item.price)}</span>
                            <small>${item.sold ? "Sold" : "Active"}</small>
                        </div>

                        <div class="seller-actions">
                            <button class="outline-btn"
                                data-edit="${item.id}">Edit</button>

                            <button class="outline-btn"
                                data-delete="${item.id}">Delete</button>

                            ${!item.sold ? `
                                <button class="gold-btn"
                                    data-sold="${item.id}">
                                    Mark Sold
                                </button>
                            ` : ""}
                        </div>
                    </div>
                `).join("")
                : '<p class="modal-note">You have not added any listings yet.</p>'}
        </div>

        <h3 class="dashboard-heading">Sales Overview</h3>

        <p class="modal-note">
            Total sold items: ${sold.length}<br>
            Total demo sales value: ${money(totalValue)}
        </p>
    `;

    document.getElementById("bidderTab").className = "outline-btn";
    document.getElementById("sellerTab").className = "gold-btn";

    document.getElementById("addItemBtn").onclick = () => {
        showListingForm();
    };

    document.getElementById("sellerItems").onclick = event => {
        const edit = event.target.closest("[data-edit]");
        const remove = event.target.closest("[data-delete]");
        const soldButton = event.target.closest("[data-sold]");

        if (edit) {
            editListing(Number(edit.dataset.edit));
        }

        if (remove) {
            deleteListing(Number(remove.dataset.delete));
        }

        if (soldButton) {
            markItemSold(Number(soldButton.dataset.sold));
        }
    };
}


// ADD OR EDIT LISTING


// ADD OR EDIT LISTING

function showListingForm(item = null) {
    const editing = Boolean(item);

    openModal(`
        <p class="eyebrow dark">SELLER MANAGEMENT</p>
        <h2>${editing ? "Edit Listing" : "Add New Item"}</h2>

        <p class="intro">
            ${editing ? "Update your auction item details." :
                "Create a new auction listing."}
        </p>

        <form id="listingForm">

            <label class="form-field">
                <span>Item Name</span>
                <input name="name" required
                    value="${item?.name || ""}">
            </label>

            <label class="form-field">
                <span>Description</span>
                <input name="artist" required
                    value="${item?.artist || ""}">
            </label>

            <label class="form-field">
                <span>Category</span>
                <select name="category" required>
                    ${["Art", "Antiques", "Jewellery", "Luxury"].map(cat => `
                        <option value="${cat}"
                            ${item?.category === cat ? "selected" : ""}>
                            ${cat}
                        </option>
                    `).join("")}
                </select>
            </label>

            <label class="form-field">
                <span>Starting Bid (₹)</span>
                <input type="number" name="price"
                    min="100" required
                    value="${item?.price || 1000}">
            </label>

            <label class="form-field">
                <span>Image URL</span>
                <input type="url" name="image" required
                    value="${item?.image || ""}"
                    placeholder="https://example.com/image.jpg">
            </label>

            <button type="submit" class="gold-btn form-submit">
                ${editing ? "Save Changes" : "Publish Listing"} ↗
            </button>
        </form>
    `);

    document.getElementById("listingForm").onsubmit = event => {
        event.preventDefault();

        const data = Object.fromEntries(
            new FormData(event.target)
        );

        if (!/^https?:\/\//i.test(data.image)) {
            showToast("Please enter a valid image URL.");
            return;
        }

        if (editing) {
            const index = sellerListings.findIndex(
                a => a.id === item.id
            );

            if (index !== -1) {
                sellerListings[index] = {
                    ...sellerListings[index],
                    ...data,
                    price: Number(data.price)
                };
            }
        } else {
            sellerListings.push({
                id: Date.now(),
                ...data,
                price: Number(data.price),
                end: Date.now() + 7 * 24 * 60 * 60 * 1000,
                history: [],
                seller: currentUser.email,
                sold: false
            });
        }

        saveSellerData();
        closeModal();
        displayAuctions();
        showSellerDashboard();

        showToast(editing
            ? "Listing updated successfully!"
            : "New auction item published!");
    };
}



// EDIT LISTING

function editListing(id) {
    const item = sellerListings.find(a => a.id === id);

    if (item) showListingForm(item);
}


// DELETE LISTING

function deleteListing(id) {
    if (!confirm("Are you sure you want to delete this listing?")) {
        return;
    }

    sellerListings = sellerListings.filter(a => a.id !== id);

    saveSellerData();
    displayAuctions();
    showSellerDashboard();

    showToast("Listing deleted.");
}


// MARK ITEM AS SOLD

function markItemSold(id) {
    const item = sellerListings.find(a => a.id === id);

    if (!item) return;

    if (!confirm("Mark this item as sold?")) return;

    item.sold = true;

    soldItems.push({
        name: item.name,
        price: item.price,
        seller: currentUser.email,
        buyer: item.highestBidder || null,
        date: new Date().toLocaleString()
    });

    saveSellerData();
    displayAuctions();
    showSellerDashboard();

    showToast("Item marked as sold!");
}

function updateLoginButton() {
    document.getElementById("loginBtn").textContent =
        currentUser ? "My Account" : "Sign In";
}

// AUCTION CARD BUTTON EVENTS

grid.addEventListener("click", event => {
    const watch = event.target.closest("[data-watch]");
    const bid = event.target.closest("[data-bid]");
    const details = event.target.closest("[data-details]");

    if (watch) {
        const id = Number(watch.dataset.watch);

        if (watchlist.includes(id)) {
            watchlist = watchlist.filter(item => item !== id);
            showToast("Removed from watchlist.");
        } else {
            watchlist.push(id);
            showToast("Added to watchlist.");
        }

        saveData();
        updateWatchCount();
        displayAuctions();
    }

    if (bid) {
        placeBid(Number(bid.dataset.bid));
    }

    if (details) {
        showDetails(Number(details.dataset.details));
    }
});

// SEARCH AND FILTERS

document.getElementById("searchInput")
    .addEventListener("input", displayAuctions);

document.getElementById("categoryFilter")
    .addEventListener("change", displayAuctions);

document.getElementById("sortFilter")
    .addEventListener("change", displayAuctions);

// CATEGORY CARDS

document.querySelectorAll(".category-card").forEach(card => {
    card.addEventListener("click", () => {
        document.getElementById("categoryFilter").value =
            card.dataset.category;

        displayAuctions();

        document.getElementById("auctions")
            .scrollIntoView({ behavior: "smooth" });
    });
});

// HEADER BUTTONS

document.getElementById("loginBtn").addEventListener("click", () => {
    currentUser ? showDashboard() : showAuth("login");
});

document.getElementById("registerBtn").addEventListener("click", () => {
    showAuth("register");
});

document.getElementById("watchBtn").addEventListener("click", showWatchlist);

// MOBILE NAVIGATION

document.getElementById("menuToggle").addEventListener("click", () => {
    document.getElementById("navbar").classList.toggle("open");
});

document.querySelectorAll("#navbar a").forEach(link => {
    link.addEventListener("click", () => {
        document.getElementById("navbar").classList.remove("open");
    });
});

// SIGN IN BUTTON
const loginButton = document.getElementById("loginBtn");

if (loginButton) {
    loginButton.addEventListener("click", () => {
        if (currentUser) {
            showDashboard();
        } else {
            showAuth("login");
        }
    });
}

// JOIN TO BID BUTTON
const registerButton = document.getElementById("registerBtn");

if (registerButton) {
    registerButton.addEventListener("click", () => {
        showAuth("register");
    });
}


// INITIALIZE WEBSITE

displayAuctions();
updateWatchCount();
updateLoginButton();
