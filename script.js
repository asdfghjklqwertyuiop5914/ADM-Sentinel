let allPets = [];
let currentFilter = "all";

const cardsGrid = document.getElementById("cardsGrid");
const searchInput = document.getElementById("searchInput");
const filterButtons = document.querySelectorAll(".filter-btn");
const pages = document.querySelectorAll(".page");
const navLinks = document.querySelectorAll(".nav-link");

function showPage(pageName, updateHash = true) {
  pages.forEach((p) => p.classList.remove("active"));
  navLinks.forEach((link) => link.classList.remove("active"));

  const targetPage = document.getElementById(`page-${pageName}`) || document.getElementById("page-home");
  const validName = targetPage.id.replace("page-", "");
  targetPage.classList.add("active");

  const activeLink = document.querySelector(`.nav-link[data-page="${validName}"]`);
  if (activeLink) activeLink.classList.add("active");

  if (updateHash) {
    window.location.hash = validName;
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-page]").forEach((el) => {
  el.addEventListener("click", (e) => {
    e.preventDefault();
    showPage(el.dataset.page);
  });
});

window.addEventListener("hashchange", () => {
  const hash = window.location.hash.replace("#", "") || "home";
  showPage(hash, false);
});

// Load initial page from URL hash (defaults to home)
showPage(window.location.hash.replace("#", "") || "home", false);

function renderCards() {
  const query = searchInput.value.trim().toLowerCase();

  const filtered = allPets.filter((pet) => {
    const matchesFilter = currentFilter === "all" || pet.severity === currentFilter;
    const matchesSearch =
      pet.name.toLowerCase().includes(query) ||
      pet.reason.toLowerCase().includes(query);
    return matchesFilter && matchesSearch;
  });

  if (filtered.length === 0) {
    cardsGrid.innerHTML = `<p class="muted">No flagged pets match your search.</p>`;
    return;
  }

  cardsGrid.innerHTML = filtered
    .map(
      (pet) => `
      <article class="card">
        <div class="card-top">
          <div>
            <div class="pet-name">${pet.name}</div>
            <div class="pet-variant">${pet.variant}</div>
          </div>
          <span class="badge ${pet.severity}">${pet.status}</span>
        </div>
        <ul class="meta-list">
          <li><strong>Origin:</strong> ${pet.originCost}</li>
          <li><strong>Movement:</strong> ${pet.movement}</li>
          <li><strong>Liquidity:</strong> ${pet.liquidity}</li>
        </ul>
        <p class="reason">${pet.reason}</p>
      </article>
    `
    )
    .join("");
}

fetch("data.json")
  .then((res) => res.json())
  .then((data) => {
    allPets = data;
    renderCards();
  })
  .catch(() => {
    cardsGrid.innerHTML = `<p class="muted">Could not load data.json. Make sure it is valid JSON.</p>`;
  });

searchInput.addEventListener("input", renderCards);

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderCards();
  });
});
