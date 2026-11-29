const currentCityBtn = document.querySelector(".cityButton");
const citySearch = document.querySelector(".citySearchWrap");
const searchBackBtn = document.querySelector(".searchBackButton");

let city = "Warszawa, Polska";

async function loadWeather() {
  const weatherData = await getData(city);
  updateWeather(weatherData);
  const timeNow = new Date();
  const currentHour = timeNow.getHours();
  hourlyCards(weatherData, currentHour);
  scrollToCurrent();
}
loadWeather();

async function getData(city) {
  const url =
    "https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/" +
    `${encodeURIComponent(city)}` +
    `?unitGroup=metric&include=hours,current`;
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Response status: ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error(error.message);
  }
}

//logika przycisku otwierania wyszukiwania
currentCityBtn.addEventListener("click", () => {
  citySearch.toggleAttribute("hidden");
});

searchBackBtn.addEventListener("click", () => {
  citySearch.toggleAttribute("hidden");
});

const weatherAxle = document.querySelector(".weatherAxle");
const nowHour = document.querySelector("#now");

const beforeBtn = document.querySelector(".testPrzed");
const afterBtn = document.querySelector(".testPo");

beforeBtn.addEventListener("click", () => {});

afterBtn.addEventListener("click", () => {});

//funkcja tworząca karte temperatury :) możliwe argumenty to "before" i "after"
function axleCard(hourData, currentHour) {
  const weatherIcon = document.createElement("img");
  weatherIcon.setAttribute("src", "./media/sun-light.svg");
  weatherIcon.setAttribute("alt", "Sunny Weather");

  const weatherHour = document.createElement("span");
  dateTime = hourData.datetime.slice(0, 5);
  weatherHour.textContent = dateTime;

  //stworzenie hourTop
  const hourTop = document.createElement("div");
  hourTop.classList.add("hourTop");
  hourTop.append(weatherHour, weatherIcon);

  const hourTemp = document.createElement("span");
  hourTemp.classList.add("hourTemp");
  hourTemp.textContent = `${hourData.temp}\u00B0`;

  //stworzenie całej carty hour
  const hourContainer = document.createElement("li");
  hourContainer.classList.add("hour");
  hourContainer.append(hourTop, hourTemp);
  hourContainer.id = `${hourData.datetime.slice(0, 2)}`;
  if (hourContainer.id == currentHour) {
    hourContainer.querySelector("span").textContent = "Teraz";
    hourContainer.id = "now";
  }

  return hourContainer;
}

const cityName = document.querySelector(".city");
const cityDesc = document.querySelector(".currentCityDescription");
const mainTemp = document.querySelector(".mainTemp");
const feelsTemp = document.querySelector(".feelsTemp");
const highTemp = document.querySelector(".highTemp");
const lowTemp = document.querySelector(".lowTemp");
const rainProb = document.querySelector(".rainProbability");
const windSpeed = document.querySelector(".windSpeed");

function updateWeather(weatherData) {
  const cityAddress = weatherData.resolvedAddress.split(",");
  currentCityBtn.textContent = cityAddress[0];
  cityName.textContent = `${cityAddress[0]} Pogoda`;
  cityDesc.textContent = `${weatherData.resolvedAddress}`;
  const currentDay = weatherData.days[0];
  const currentConditions = weatherData.currentConditions;
  mainTemp.textContent = `${currentConditions.temp}\u00B0`;
  feelsTemp.textContent = `Odczuwalne: ${currentConditions.feelslike}\u00B0`;
  highTemp.textContent = `H: ${currentDay.tempmax}\u00B0`;
  lowTemp.textContent = `L: ${currentDay.tempmin}\u00B0`;
  rainProb.textContent = `Prawdopodobieństwo opadów: ${currentDay.precipprob}%`;
  windSpeed.textContent = `Prędkość wiatru: ${currentConditions.windspeed} km/h`;
}

const refreshBtn = document.querySelector(".refreshButton");
let rotation = 360;

refreshBtn.addEventListener("click", () => {
  loadWeather();
  refreshBtn.style.transform = `rotate(${rotation}deg)`;
  rotation += 360;
  scrollToCurrent();
});

function scrollToCurrent() {
  const currentHourContainer = document.querySelector(".weatherAxle #now");
  currentHourContainer.scrollIntoView({ behavior: "instant", block: "end" });
}

function hourlyCards(weatherData, currentHour) {
  const hourData = weatherData.days[0].hours;
  const children = hourData.map((hour) => axleCard(hour, currentHour));
  weatherAxle.replaceChildren(...children);
}
