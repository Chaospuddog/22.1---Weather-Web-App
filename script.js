const currentCityBtn = document.querySelector(".cityButton");
const citySearch = document.querySelector(".citySearchWrap");
const searchBackBtn = document.querySelector(".searchBackButton");

let city = "Łódź, Polska";

async function loadWeather() {
  const weatherData = await getData(city);
  updateWeather(weatherData);
  const currentHour = weatherData.currentConditions.datetime.slice(0, 2);
  hourlyCards(weatherData, currentHour);
  scrollToCurrent();
}

async function userUpdate() {
  const citiesList = await getCitiesList(userInput.value);
  const searchResults = updateCitiesList(citiesList?.results);
}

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

async function getCitiesList(userInput) {
  const url =
    "https://geocoding-api.open-meteo.com/v1/search?name=" +
    `${encodeURIComponent(userInput)}` +
    "&count=5&language=pl&format=json";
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

const searchResults = document.querySelector(".searchResults");

function updateCitiesList(citiesList) {
  if (!Array.isArray(citiesList)) {
    searchResults.replaceChildren();
    return;
  }
  console.log(citiesList);

  const items = citiesList.map((c) => {
    const pin = document.createElement("img");
    pin.setAttribute("src", "./media/map-pin.svg");
    pin.setAttribute("alt", "");
    pin.classList.add("pin");

    const cityBtn = document.createElement("button");
    const cityName = document.createElement("span");
    cityName.classList.add("cityName");
    cityName.textContent = c.name;
    const cityVoid = document.createElement("span");
    cityVoid.classList.add("cityVoid");
    cityVoid.textContent = `${c.admin1}, ${c.country}`;

    const star = document.createElement("img");
    star.setAttribute("src", "./media/star.svg");
    star.setAttribute("alt", "favorite");

    cityBtn.append(cityName, cityVoid);

    cityBtn.addEventListener("click", () => {
      city = `${c.name}, ${c.country}`;
      citySearch.toggleAttribute("hidden");
      loadWeather();
    });

    const cityWrap = document.createElement("div");
    cityWrap.classList.add("cityWrap");
    cityWrap.append(pin, cityBtn, star);

    return cityWrap;
  });

  searchResults.replaceChildren(...items);
}

const userInput = document.querySelector(".inputField");
userInput.addEventListener("keyup", () => {
  userUpdate();
});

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
  const weatherIcon = hourlyIconUpdate(hourData);

  const weatherHour = document.createElement("span");
  let dateTime = hourData.datetime.slice(0, 5);
  weatherHour.textContent = dateTime;

  //stworzenie hourTop
  const hourTop = document.createElement("div");
  hourTop.classList.add("hourTop");
  hourTop.append(weatherHour, weatherIcon);

  const hourTemp = document.createElement("span");
  hourTemp.classList.add("hourTemp");
  hourTemp.textContent = `${hourData.temp}\u00B0`;

  const rainProb = document.createElement("span");
  rainProb.classList.add("rainProb");
  rainProb.textContent = `${hourData.precipprob}%`;
  const rainProbIcon = document.createElement("img");
  rainProbIcon.classList.add("rainProbIcon");
  rainProbIcon.setAttribute("src", "./media/droplet.svg");
  rainProbIcon.setAttribute("alt", " ");

  const rainProbContainer = document.createElement("div");
  rainProbContainer.classList.add("rainProbContainer");
  rainProbContainer.append(rainProbIcon, rainProb);

  //stworzenie całej carty hour
  const hourContainer = document.createElement("li");
  hourContainer.classList.add("hour");
  hourContainer.append(hourTop, hourTemp, rainProbContainer);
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
  rainProb.textContent = `Opady dzisiaj: ${currentDay.precipprob}%`;
  windSpeed.textContent = `Prędkość wiatru: ${currentConditions.windspeed} km/h`;
  updateMainIcon(weatherData);
}

const refreshBtn = document.querySelector(".refreshButton");
let rotation = 360;

refreshBtn.addEventListener("click", () => {
  loadWeather();
  refreshBtn.style.transform = `rotate(${rotation}deg)`;
  rotation += 360;
});

function scrollToCurrent() {
  const currentHourContainer = document.querySelector(".weatherAxle #now");
  currentHourContainer.scrollIntoView({ behavior: "smooth", block: "end" });
}

function hourlyCards(weatherData, currentHour) {
  const hourData = weatherData.days[0].hours;
  const children = hourData.map((hour) => axleCard(hour, currentHour));
  weatherAxle.replaceChildren(...children);
}

function hourlyIconUpdate(hourData) {
  const weatherIcon = document.createElement("img");
  if (
    hourData.datetime.slice(0, 2) >= 21 ||
    hourData.datetime.slice(0, 2) <= 5
  ) {
    weatherIcon.setAttribute("src", "./media/half-moon.svg");
    weatherIcon.setAttribute("alt", "Słonecznie");
  } else if (hourData.icon === "clear-day") {
    weatherIcon.setAttribute("src", "./media/sun-light.svg");
    weatherIcon.setAttribute("alt", "Słonecznie");
  } else if (hourData.icon === "clear-night") {
    weatherIcon.setAttribute("src", "./media/half-moon.svg");
    weatherIcon.setAttribute("alt", "Cicha noc");
  } else if (hourData.icon === "rain") {
    weatherIcon.setAttribute("src", "./media/rain.svg");
    weatherIcon.setAttribute("alt", "Opady deszczu");
  } else if (hourData.icon === "snow") {
    weatherIcon.setAttribute("src", "./media/snow.svg");
    weatherIcon.setAttribute("alt", "Opady śniegu");
  } else if (hourData.icon === "fog") {
    weatherIcon.setAttribute("src", "./media/fog.svg");
    weatherIcon.setAttribute("alt", "Mgliście");
  } else if (hourData.icon === "wind") {
    weatherIcon.setAttribute("src", "./media/wind.svg");
    weatherIcon.setAttribute("alt", "Wietrznie");
  } else if (hourData.icon === "cloudy") {
    weatherIcon.setAttribute("src", "./media/cloud.svg");
    weatherIcon.setAttribute("alt", "Zachmurzenie");
  } else if (hourData.icon === "partly-cloudy-day") {
    weatherIcon.setAttribute("src", "./media/cloud-sunny.svg");
    weatherIcon.setAttribute("alt", "Częściowe zachmurzenie");
  } else if (hourData.icon === "partly-cloudy-night") {
    weatherIcon.setAttribute("src", "./media/cloud.svg");
    weatherIcon.setAttribute("alt", "Częściowe zachmurzenie");
  } else {
    console.log("problem z załadowaniem ikony");
  }
  return weatherIcon;
}

function updateMainIcon(weatherData) {
  const weatherIcon = document.querySelector(".weatherIcon");
  weatherIcon.style.filter = "brightness(0) invert(1)";
  const iconDesc = document.querySelector(".iconDescription");
  if (
    weatherData.currentConditions.datetime.slice(0, 2) >= 21 ||
    weatherData.currentConditions.datetime.slice(0, 2) <= 5
  ) {
    weatherIcon.setAttribute("src", "./media/half-moon.svg");
    weatherIcon.setAttribute("alt", "Noc");
    iconDesc.textContent = "Noc";
  } else if (weatherData.currentConditions.icon === "clear-day") {
    weatherIcon.setAttribute("src", "./media/sun-light.svg");
    weatherIcon.setAttribute("alt", "Słonecznie");
    iconDesc.textContent = "Bezchmurny dzień";
  } else if (weatherData.currentConditions.icon === "clear-night") {
    weatherIcon.setAttribute("src", "./media/half-moon.svg");
    weatherIcon.setAttribute("alt", "Cicha noc");
    iconDesc.textContent = "Bezchmurna noc";
  } else if (weatherData.currentConditions.icon === "rain") {
    weatherIcon.setAttribute("src", "./media/rain.svg");
    weatherIcon.setAttribute("alt", "Opady deszczu");
    iconDesc.textContent = "Opady deszczu";
  } else if (weatherData.currentConditions.icon === "snow") {
    weatherIcon.setAttribute("src", "./media/snow.svg");
    weatherIcon.setAttribute("alt", "Opady śniegu");
    iconDesc.textContent = "Opady śniegu";
  } else if (weatherData.currentConditions.icon === "fog") {
    weatherIcon.setAttribute("src", "./media/fog.svg");
    weatherIcon.setAttribute("alt", "Mgliście");
    iconDesc.textContent = "Mgliście";
  } else if (weatherData.currentConditions.icon === "wind") {
    weatherIcon.setAttribute("src", "./media/wind.svg");
    weatherIcon.setAttribute("alt", "Wietrznie");
    iconDesc.textContent = "Wietrznie";
  } else if (weatherData.currentConditions.icon === "cloudy") {
    weatherIcon.setAttribute("src", "./media/cloud.svg");
    weatherIcon.setAttribute("alt", "Zachmurzenie");
    iconDesc.textContent = "Zachmurzenie";
  } else if (weatherData.currentConditions.icon === "partly-cloudy-day") {
    weatherIcon.setAttribute("src", "./media/cloud-sunny.svg");
    weatherIcon.setAttribute("alt", "Częściowe zachmurzenie");
    iconDesc.textContent = "Częściowe zachmurzenie";
  } else if (weatherData.currentConditions.icon === "partly-cloudy-night") {
    weatherIcon.setAttribute("src", "./media/cloud.svg");
    weatherIcon.setAttribute("alt", "Częściowe zachmurzenie");
    iconDesc.textContent = "Częściowe zachmurzenie";
  } else {
    console.log("problem z załadowaniem ikony");
  }
  return weatherIcon;
}

loadWeather();
