const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");
const welcome = document.getElementById("welcome");
const message = document.getElementById("message");

const getUsers = () => JSON.parse(localStorage.getItem("users")) || [];
const value = (id) => document.getElementById(id).value;

function showMessage(text, type = "error") {
  message.textContent = text;
  message.className = type;
}

// Show one screen and hide the other two
function showScreen(screen) {
  [loginForm, signupForm, welcome].forEach((el) => (el.hidden = el !== screen));
  [loginForm, signupForm].forEach((form) => {
    form.reset();
    form.querySelectorAll("input:not([type=checkbox])").forEach((input) => {
      if (input.id.includes("password") || input.id === "confirm") input.type = "password";
    });
  });
  showMessage("");
}

function showWelcome(user) {
  showScreen(welcome);
  document.getElementById("welcome-text").textContent = `Welcome, ${user.name}!`;
}

// Store a hash instead of the plain password
async function hash(text) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

signupForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const name = value("name").trim();
  const email = value("email").trim().toLowerCase();
  const password = value("password");

  if (!/^[\p{L}\p{M} .'-]{2,}$/u.test(name)) return showMessage("Enter a valid name (at least 2 letters).");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showMessage("Enter a valid email address.");
  if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(password)) {
    return showMessage("Password needs 8+ characters with a letter and a number.");
  }
  if (password !== value("confirm")) return showMessage("Passwords do not match.");

  const users = getUsers();
  if (users.some((u) => u.email === email)) return showMessage("This email is already registered.");

  users.push({ name, email, password: await hash(password) });
  localStorage.setItem("users", JSON.stringify(users));

  showScreen(loginForm);
  showMessage("Account created. Please log in.", "success");
});

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const email = value("login-email").trim().toLowerCase();
  const password = value("login-password");

  if (!email || !password) return showMessage("Enter your email and password.");

  const passwordHash = await hash(password);
  const user = getUsers().find((u) => u.email === email && u.password === passwordHash);
  if (!user) return showMessage("Incorrect email or password.");

  localStorage.setItem("loggedIn", user.email);
  showWelcome(user);
  showMessage("Login successful.", "success");
});

document.getElementById("logout").addEventListener("click", () => {
  localStorage.removeItem("loggedIn");
  showScreen(loginForm);
  showMessage("You have logged out.", "success");
});

document.querySelectorAll("[data-show]").forEach((button) => {
  button.addEventListener("click", () => showScreen(document.getElementById(button.dataset.show)));
});

document.querySelectorAll(".toggle").forEach((box) => {
  box.addEventListener("change", () => {
    const ids = box.form === loginForm ? ["login-password"] : ["password", "confirm"];
    ids.forEach((id) => (document.getElementById(id).type = box.checked ? "text" : "password"));
  });
});

// Stay logged in after a page refresh
const current = getUsers().find((u) => u.email === localStorage.getItem("loggedIn"));
if (current) showWelcome(current);
