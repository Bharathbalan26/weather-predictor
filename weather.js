const cityname = document.getElementById("cityname");

const city = document.querySelector(".city");
const temper = document.querySelector(".temp");
const humidity = document.querySelector(".humidity");
const desc = document.querySelector(".desc");
const errorMessage = document.querySelector(".error");
const weatherform = document.querySelector(".weatherform");
const card = document.getElementById("card");

// Meteoblue API key (currently not working - 404 error)
// const meteoblueKey = "Dn7tIoFksiCTMrKh";

// Using Open-Meteo API (free, no API key needed) for weather data
// Open-Meteo is reliable and free to use

weatherform.addEventListener("submit", async (event) => {
    event.preventDefault();

    const cityinput = cityname.value.trim();

    if (!cityinput) {
        displayerror("Please enter a city name");
        return;
    }

    try {
        // First, convert city name to coordinates
        const coordinates = await geocodeCity(cityinput);
        // Then, fetch weather data using those coordinates
        const weatherdata = await getweatherdata(coordinates.lat, coordinates.lon);
        displayweather(weatherdata, coordinates.name);
    } catch (error) {
        console.error(error);
        displayerror("Enter a valid city name or try again");
    }
});

// Convert city name to latitude and longitude using Open-Meteo Geocoding API (free, no key required)
async function geocodeCity(city) {
    const geocodeurl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
    
    const response = await fetch(geocodeurl);
    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found");
    }

    const result = data.results[0];
    return {
        lat: result.latitude,
        lon: result.longitude,
        name: result.name,
        country: result.country
    };
}

async function getweatherdata(lat, lon) {
    // Using Open-Meteo API (free, no authentication needed)
    const apiresponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code&timezone=auto`
    );

    if (!apiresponse.ok) {
        throw new Error(`Weather API request failed: ${apiresponse.status}`);
    }

    return await apiresponse.json();
}

function displayweather(data, cityName) {
    errorMessage.textContent = "";
    
    try {
        // Extract data from Open-Meteo response
        const temp = data.current.temperature_2m;
        const weathercode = data.current.weather_code;
        const description = getWeatherDescription(weathercode);
        const currentHumidity = data.current.relative_humidity_2m;
        
        city.textContent = cityName;
        temper.textContent = `${temp} °C`;
        humidity.textContent = `Humidity: ${currentHumidity}%`;
        desc.textContent = description;

        card.style.display = "flex";
    } catch (err) {
        console.error("Error displaying weather:", err);
        displayerror("Error displaying weather data");
    }
}

// Convert WMO weather code to human-readable description
function getWeatherDescription(code) {
    const weatherDescriptions = {
        0: "Clear sky",
        1: "Mainly clear",
        2: "Partly cloudy",
        3: "Overcast",
        45: "Foggy",
        48: "Depositing rime fog",
        51: "Light drizzle",
        53: "Moderate drizzle",
        55: "Dense drizzle",
        61: "Slight rain",
        63: "Moderate rain",
        65: "Heavy rain",
        71: "Slight snow",
        73: "Moderate snow",
        75: "Heavy snow",
        77: "Snow grains",
        80: "Slight rain showers",
        81: "Moderate rain showers",
        82: "Violent rain showers",
        85: "Slight snow showers",
        86: "Heavy snow showers",
        95: "Thunderstorm",
        96: "Thunderstorm with slight hail",
        99: "Thunderstorm with heavy hail"
    };
    return weatherDescriptions[code] || "Unknown";
}

function displayerror(message) {
    errorMessage.textContent = message;
    city.textContent = "";
    temper.textContent = "";
    humidity.textContent = "";
    desc.textContent = "";
    card.style.display = "flex";
}