// 1. Dark Mode with localStorage
const themeToggle = document.getElementById("theme-toggle");
const savedTheme = localStorage.getItem("hostelfindr-theme");

if (savedTheme === "dark") {
  document.body.classList.add("dark");
  if (themeToggle) themeToggle.textContent = "Light Theme";
}

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    const isDark = document.body.classList.contains("dark");
    localStorage.setItem("hostelfindr-theme", isDark ? "dark" : "light");
    themeToggle.textContent = isDark ? "Light Theme" : "Dark Theme";
  });
}

// 2. Mobile Menu Toggle
const menuToggle = document.getElementById("menu-toggle");
const mainNav = document.getElementById("main-nav");

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    mainNav.classList.toggle("open");
  });
}

// 3. BOM: Current Year & Live Clock
const yearSpan = document.getElementById("current-year");
const clockSpan = document.getElementById("live-clock");

if (yearSpan) {
  yearSpan.textContent = new Date().getFullYear();
}

const updateClock = () => {
  if (clockSpan) {
    clockSpan.textContent = new Date().toLocaleTimeString();
  }
};

updateClock();
setInterval(updateClock, 1000);

// 4. Home Hero Search Redirect
const heroSearchForm = document.getElementById("hero-search-form");
const heroSearchInput = document.getElementById("hero-search-input");

if (heroSearchForm && heroSearchInput) {
  heroSearchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const query = encodeURIComponent(heroSearchInput.value.trim());
    window.location.href = query ? `gallery.html?search=${query}` : "gallery.html";
  });
}

// 5. Fetch JSON Data & Render Cards
const hostelGrid = document.getElementById("hostel-grid");
const searchInput = document.getElementById("search-input");
const sortSelect = document.getElementById("sort-select");
const filterButtons = document.querySelectorAll(".filter-btn");
const galleryStatus = document.getElementById("gallery-status");
const detailMain = document.getElementById("hostel-detail-main");

let allHostels = [];
let activeCategory = "All";

const renderHostelCards = (items) => {
  if (!hostelGrid) return;
  hostelGrid.innerHTML = "";

  if (galleryStatus) {
    galleryStatus.textContent = `Showing ${items.length} verified hostel(s)`;
  }

  items.forEach((hostel) => {
    const card = document.createElement("article");
    card.className = "hostel-card";

    const imgLink = document.createElement("a");
    imgLink.href = hostel.page;

    const img = document.createElement("img");
    img.src = hostel.image;
    img.alt = `${hostel.name} in ${hostel.sector}`;
    imgLink.append(img);

    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = hostel.category;

    const title = document.createElement("h3");
    const titleLink = document.createElement("a");
    titleLink.href = hostel.page;
    titleLink.textContent = hostel.name;
    title.append(titleLink);

    const location = document.createElement("p");
    location.textContent = `${hostel.sector} • ${hostel.distance}`;

    const price = document.createElement("p");
    price.className = "price-tag";
    price.textContent = `PKR ${hostel.price.toLocaleString()} / month`;

    const actions = document.createElement("div");
    actions.className = "card-actions";

    const specsBtn = document.createElement("a");
    specsBtn.href = hostel.page;
    specsBtn.className = "btn-outline btn-sm";
    specsBtn.textContent = "Specifications";

    const bookBtn = document.createElement("a");
    bookBtn.href = `contact.html?hostel=${encodeURIComponent(hostel.name)}`;
    bookBtn.className = "btn-primary btn-sm";
    bookBtn.textContent = "Book Visit";

    actions.append(specsBtn, bookBtn);
    card.append(imgLink, badge, title, location, price, actions);
    hostelGrid.append(card);
  });
};

const applyDirectoryFilters = () => {
  const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
  const sortMode = sortSelect ? sortSelect.value : "default";

  let filtered = allHostels.filter((item) => {
    const matchesCategory = activeCategory === "All" || item.category === activeCategory;
    const matchesQuery =
      item.name.toLowerCase().includes(query) ||
      item.sector.toLowerCase().includes(query) ||
      item.distance.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query);
    return matchesCategory && matchesQuery;
  });

  if (sortMode === "low-high") {
    filtered = [...filtered].sort((a, b) => a.price - b.price);
  } else if (sortMode === "high-low") {
    filtered = [...filtered].sort((a, b) => b.price - a.price);
  }

  renderHostelCards(filtered);
};

if (searchInput) {
  searchInput.addEventListener("input", applyDirectoryFilters);
}

if (sortSelect) {
  sortSelect.addEventListener("change", applyDirectoryFilters);
}

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeCategory = btn.dataset.category;
    applyDirectoryFilters();
  });
});

// 6. Contact Form Validation & Pre-selection
const contactForm = document.getElementById("contact-form");
const hostelChoiceSelect = document.getElementById("hostel-choice");
const feedbackMsg = document.getElementById("form-feedback");

if (hostelChoiceSelect) {
  const params = new URLSearchParams(window.location.search);
  const preselectedHostel = params.get("hostel");
  if (preselectedHostel) {
    hostelChoiceSelect.value = preselectedHostel;
  }
}

if (contactForm && feedbackMsg) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const nameVal = document.getElementById("full-name").value.trim();
    const emailVal = document.getElementById("email").value.trim();
    const hostelVal = hostelChoiceSelect.value;
    const messageVal = document.getElementById("message").value.trim();

    feedbackMsg.className = "feedback-msg";

    if (nameVal === "" || emailVal === "" || hostelVal === "" || messageVal === "") {
      feedbackMsg.classList.add("error");
      feedbackMsg.textContent = "Please fill in all four fields before submitting your visit request.";
      return;
    }

    if (!emailVal.includes("@") || !emailVal.includes(".")) {
      feedbackMsg.classList.add("error");
      feedbackMsg.textContent = "Please enter a valid university or personal email address.";
      return;
    }

    feedbackMsg.classList.add("success");
    feedbackMsg.textContent = `Request received, ${nameVal}! The warden at ${hostelVal} will reply to ${emailVal} shortly.`;
    contactForm.reset();
  });
}