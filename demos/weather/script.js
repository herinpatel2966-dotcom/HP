// PASTE YOUR OPENWEATHERMAP API KEY BETWEEN THE QUOTES
const API_KEY = "02a15f1a675e161c4526198d65854d73";

const API_URL = "https://api.openweathermap.org/data/2.5/weather";

const form = document.getElementById("search-form");
const input = document.getElementById("city-input");
const button = form.querySelector("button");
const message = document.getElementById("message");
const result = document.getElementById("result");

let clock;

function setText(id, text) {
  document.getElementById(id).textContent = text;
}

async function getWeather(city) {
  const url = `${API_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;
  const response = await fetch(url).catch(() => {
    throw new Error("Network error. Check your internet connection.");
  });

  if (response.status === 404) throw new Error("City not found. Check the spelling.");
  if (response.status === 401) throw new Error("Invalid or inactive API key.");
  if (response.status === 429) throw new Error("Too many requests. Try again later.");
  if (!response.ok) throw new Error("Weather service error. Try again later.");

  return response.json();
}

// data.timezone is the city's offset from UTC in seconds
function showTime(offset) {
  const cityTime = new Date(Date.now() + offset * 1000);
  setText("time", cityTime.toLocaleString("en-IN", {
    timeZone: "UTC",
    dateStyle: "full",
    timeStyle: "short",
  }));
}

function showWeather(data) {
  const { description, icon } = data.weather[0];

  setText("city", `${data.name}, ${data.sys.country}`);
  setText("temperature", `${Math.round(data.main.temp)}°C`);
  setText("condition", description);
  setText("humidity", `${data.main.humidity}%`);
  setText("wind", `${(data.wind.speed * 3.6).toFixed(1)} km/h`); // API gives m/s

  const image = document.getElementById("icon");
  image.src = `https://openweathermap.org/img/wn/${icon}@2x.png`;
  image.alt = description;

  clearInterval(clock);
  showTime(data.timezone);
  clock = setInterval(() => showTime(data.timezone), 1000);

  result.hidden = false;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const city = input.value.trim();
  result.hidden = true;
  message.textContent = "";

  if (!city) {
    message.textContent = "Please enter a city name.";
    return;
  }

  message.textContent = "Loading...";
  button.disabled = true;
  try {
    showWeather(await getWeather(city));
    message.textContent = "";
  } catch (error) {
    message.textContent = error.message;
  } finally {
    button.disabled = false;
  }
});
