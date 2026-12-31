const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

// Mobile menu
$("#menu-btn").addEventListener("click", () => {
  const open = $("#menu").classList.toggle("open");
  $("#menu-btn").setAttribute("aria-expanded", open);
});

// Dark/light mode, saved in LocalStorage
if (localStorage.getItem("theme") === "dark") document.body.classList.add("dark");
$("#theme-btn").addEventListener("click", () => {
  const dark = document.body.classList.toggle("dark");
  localStorage.setItem("theme", dark ? "dark" : "light");
});

// Scroll to top
window.addEventListener("scroll", () => $("#top-btn").classList.toggle("show", window.scrollY > 150));
$("#top-btn").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

// Typing effect (home page)
const typing = $("#typing");
if (typing) {
  const words = ["web developer", "problem solver", "quick learner"];
  let word = 0, length = 0, step = 1;
  (function type() {
    length += step;
    typing.textContent = words[word].slice(0, length);
    let delay = step > 0 ? 110 : 60;
    if (length === words[word].length) { step = -1; delay = 1400; }
    else if (length === 0) { step = 1; word = (word + 1) % words.length; }
    setTimeout(type, delay);
  })();
}

// Skill progress bars
$$(".skill").forEach((skill) => {
  const fill = skill.querySelector(".fill");
  const grow = () => (fill.style.width = skill.dataset.level + "%");
  setTimeout(grow, 200);
  skill.addEventListener("click", () => {
    fill.style.width = "0";
    setTimeout(grow, 1300);
  });
});

// Project search and filtering
const search = $("#search");
if (search) {
  let category = "all";
  const filterProjects = () => {
    const query = search.value.trim().toLowerCase();
    let shown = 0;
    $$(".project").forEach((card) => {
      const match = (category === "all" || card.dataset.category === category) &&
        card.textContent.toLowerCase().includes(query);
      card.hidden = !match;
      if (match) shown++;
    });
    $("#empty").hidden = shown > 0;
  };
  search.addEventListener("input", filterProjects);
  $$("[data-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      category = button.dataset.filter;
      $$("[data-filter]").forEach((b) => b.classList.toggle("outline", b !== button));
      filterProjects();
    });
  });
}

// Contact form validation
const form = $("#contact-form");
if (form) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const { name, email, message } = form.elements;
    const errors = [
      name.value.trim().length < 2 ? "Enter your name." : "",
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ? "" : "Enter a valid email.",
      message.value.trim().length < 10 ? "Write at least 10 characters." : "",
    ];
    form.querySelectorAll("small").forEach((el, i) => (el.textContent = errors[i]));
    const valid = errors.every((error) => !error);
    $("#status").textContent = valid ? "Thank you! Your message passed validation (demo: nothing is sent)." : "";
    if (valid) form.reset();
  });
}