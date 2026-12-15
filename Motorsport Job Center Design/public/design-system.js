const navItems = [...document.querySelectorAll(".nav-item")],
  sections = [...document.querySelectorAll(".section")],
  sidebar = document.querySelector(".sidebar"),
  searchOverlay = document.querySelector("#searchOverlay"),
  searchInput = document.querySelector("#docSearch"),
  searchResult = document.querySelector("#searchResult"),
  toast = document.querySelector("#toast"),
  modal = document.querySelector("#modal")

const docs = [
  {
    title: "Brand foundation",
    section: "brand-foundation",
    text: "Purpose, promise, positioning, values and brand attributes",
  },
  {
    title: "Personas",
    section: "personas",
    text: "Eight career personas and user journey definitions",
  },
  {
    title: "UX principles",
    section: "principles",
    text: "Clarity, trust, career-first and precision rules",
  },
  {
    title: "Visual identity",
    section: "identity",
    text: "Logo, imagery, iconography and visual language",
  },
  {
    title: "Typography",
    section: "typography",
    text: "Type scale, hierarchy and rhythm",
  },
  {
    title: "Color system",
    section: "colors",
    text: "Brand, semantic and neutral colour tokens",
  },
  {
    title: "Spacing & layout",
    section: "spacing",
    text: "Spacing scale, grids and page structure",
  },
  {
    title: "Components",
    section: "components",
    text: "Buttons, inputs, badges, tabs, alerts and modals",
  },
  {
    title: "Navigation",
    section: "navigation",
    text: "Desktop, tablet and mobile navigation rules",
  },
  {
    title: "Forms",
    section: "forms",
    text: "Label, validation and privacy conventions",
  },
  {
    title: "Data & tables",
    section: "data",
    text: "Structured comparisons and application data",
  },
  {
    title: "Cards",
    section: "cards",
    text: "Job, team and profile card rules",
  },
  { title: "Icons", section: "icons", text: "Icon style, size and usage" },
  {
    title: "Imagery",
    section: "imagery",
    text: "Photography direction and visual examples",
  },
  {
    title: "Motion",
    section: "motion",
    text: "Animation timing and interaction standards",
  },
  {
    title: "Content & tone",
    section: "content",
    text: "Voice matrix and UI language glossary",
  },
  {
    title: "Accessibility",
    section: "accessibility",
    text: "Contrast, keyboard, focus and assistive technology",
  },
  {
    title: "Responsive design",
    section: "responsive",
    text: "Breakpoints and device layouts",
  },
  {
    title: "Data visualization",
    section: "visualization",
    text: "Charts, metrics and progress signals",
  },
  {
    title: "Brand voice",
    section: "voice",
    text: "Voice matrix and terminology",
  },
  {
    title: "Developer guidelines",
    section: "guidelines",
    text: "Tokens, naming, components and testing",
  },
  {
    title: "Design system playground",
    section: "playground",
    text: "Live component examples",
  },
]

function showToast(message) {
  toast.textContent = message
  toast.classList.add("visible")
  clearTimeout(showToast.timer)
  showToast.timer = setTimeout(() => toast.classList.remove("visible"), 2200)
}

function closeSearch() {
  searchOverlay.classList.remove("visible")
  document.body.style.overflow = ""
}

function renderResults(q) {
  const value = q.trim().toLowerCase()
  if (!value) {
    searchResult.innerHTML = ""
    return
  }
  const matches = docs.filter((d) =>
    `${d.title} ${d.text}`.toLowerCase().includes(value),
  )
  searchResult.innerHTML = matches.length
    ? matches
        .map(
          (d) =>
            `<a href="#${d.section}" data-close-search>${d.title}<small>${d.text}</small></a>`,
        )
        .join("")
    : "<a>No matching documentation found.</a>"
}

function setActiveNav(id) {
  navItems.forEach((item) =>
    item.classList.toggle("active", item.getAttribute("href") === `#${id}`),
  )
}

const observer = new IntersectionObserver(
  (entries) => {
    entries
      .filter((e) => e.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
      .forEach((entry) => setActiveNav(entry.target.id))
  },
  { rootMargin: "-20% 0px -65% 0px", threshold: [0.05, 0.2, 0.5] },
)
sections.forEach((section) => observer.observe(section))

document
  .querySelectorAll("[data-scroll]")
  .forEach((btn) =>
    btn.addEventListener("click", () =>
      document
        .querySelector(btn.dataset.scroll)
        ?.scrollIntoView({ behavior: "smooth" }),
    ),
  )

document.querySelectorAll("[data-tabs] button").forEach((button) =>
  button.addEventListener("click", () => {
    document
      .querySelectorAll("[data-tabs] button")
      .forEach((tab) => tab.classList.remove("active"))
    button.classList.add("active")
    document
      .querySelectorAll("[data-persona]")
      .forEach((panel) =>
        panel.classList.toggle(
          "active",
          panel.dataset.persona === button.dataset.tab,
        ),
      )
  }),
)

document.querySelectorAll("[data-copy]").forEach((button) =>
  button.addEventListener("click", async () => {
    const code =
      button.closest(".code-block").querySelector("code")?.textContent ||
      button.closest(".code-block").querySelector("pre").textContent
    try {
      await navigator.clipboard.writeText(code)
      showToast("Code copied")
    } catch {
      showToast("Copy is unavailable")
    }
  }),
)

document.querySelector("#searchOpen").addEventListener("click", () => {
  searchOverlay.classList.add("visible")
  document.body.style.overflow = "hidden"
  setTimeout(() => searchInput.focus(), 40)
})

document.querySelector("#searchClose").addEventListener("click", closeSearch)
searchOverlay.addEventListener("click", (e) => {
  if (e.target === searchOverlay || e.target.matches("[data-close-search]"))
    closeSearch()
})
searchInput.addEventListener("input", (e) => renderResults(e.target.value))

document
  .querySelector("#sidebarClose")
  .addEventListener("click", () => sidebar.classList.remove("open"))
document
  .querySelector("#menuButton")
  ?.addEventListener("click", () => sidebar.classList.toggle("open"))

document.querySelector("#themeToggle").addEventListener("click", () => {
  document.body.classList.toggle("light")
  showToast(
    document.body.classList.contains("light")
      ? "Light theme enabled"
      : "Dark theme enabled",
  )
})

document
  .querySelector("#openModalDemo")
  .addEventListener("click", () => modal.classList.add("visible"))
document
  .querySelectorAll("[data-close-modal]")
  .forEach((el) =>
    el.addEventListener("click", () => modal.classList.remove("visible")),
  )
document.querySelectorAll(".save-btn").forEach((btn) =>
  btn.addEventListener("click", () => {
    btn.textContent = btn.textContent === "☆" ? "★" : "☆"
    showToast(btn.textContent === "★" ? "Job saved" : "Job removed")
  }),
)
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeSearch()
    modal.classList.remove("visible")
  }
})

navItems.forEach((item) =>
  item.addEventListener("click", () => {
    sidebar.classList.remove("open")
    navItems.forEach((n) => n.classList.remove("active"))
    item.classList.add("active")
  }),
)

document.querySelectorAll(".persona-flow").forEach((flow) => {
  const clearHighlight = () =>
    flow
      .querySelectorAll(".is-path-highlighted")
      .forEach((node) => node.classList.remove("is-path-highlighted"))

  const highlightPath = (source) => {
    clearHighlight()

    const paths = (source.dataset.flowPath || "").split(/\s+/).filter(Boolean)

    flow.querySelectorAll("[data-flow-path]").forEach((node) => {
      const nodePaths = (node.dataset.flowPath || "").split(/\s+/)

      if (paths.some((path) => nodePaths.includes(path)))
        node.classList.add("is-path-highlighted")
    })
  }

  flow.querySelectorAll(".flow-step,.flow-decision").forEach((step) => {
    step.addEventListener("mouseenter", () => highlightPath(step))

    step.addEventListener("mouseleave", clearHighlight)

    step.addEventListener("focusin", () => highlightPath(step))

    step.addEventListener("focusout", clearHighlight)
  })
})
