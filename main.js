
const cityInput = document.getElementById("cityInput");
const searchButton = document.getElementById("searchButton");

const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const weatherDescription = document.getElementById("weatherDescription");
const weatherImage = document.getElementById("weatherImage");

const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const feelsLike = document.getElementById("feelsLike");
const message = document.getElementById("message");

// Weather photographs
const weatherPhotos = {
    snow: "https://images.unsplash.com/photo-1517299321609-52687d1bc55a?w=1200",
    rain: "https://images.unsplash.com/photo-1519692933481-e162a57d6721?w=1200",
    sunny: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1200",
    cloudy: "https://images.unsplash.com/photo-1534088568595-a066f410bcda?w=1200",
    storm: "https://images.unsplash.com/photo-1605727216801-e27ce1d0cc28?w=1200"
};

// Search button click
searchButton.addEventListener("click", getWeather);

// Search using Enter key
cityInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        getWeather();
    }
});

async function getWeather() {

    const city = cityInput.value.trim();

    if (!city) {
        message.textContent = "Please enter a city!";
        return;
    }

    message.textContent = "Searching...";
    searchButton.disabled = true;

    try {

        // 1. Find the city
        const locationURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const locationResponse = await fetch(locationURL);

        if (!locationResponse.ok) {
            throw new Error("Could not connect to location API.");
        }

        const locationData = await locationResponse.json();

        if (!locationData.results || locationData.results.length === 0) {
            throw new Error("City not found. Please try again.");
        }

        const location = locationData.results[0];

        // 2. Get coordinates
        const latitude = location.latitude;
        const longitude = location.longitude;

        // 3. Get current weather
        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,rain,snowfall,weather_code,wind_speed_10m&temperature_unit=celsius&wind_speed_unit=kmh`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Could not retrieve weather information.");
        }

        const weatherData = await weatherResponse.json();

        const current = weatherData.current;

        // 4. Display information
        cityName.textContent =
            location.name + ", " + location.country;

        temperature.textContent =
            Math.round(current.temperature_2m) + "°C";

        humidity.textContent =
            current.relative_humidity_2m + "%";

        windSpeed.textContent =
            current.wind_speed_10m + " km/h";

        feelsLike.textContent =
            Math.round(current.apparent_temperature) + "°C";

        // 5. Identify the weather
        const code = current.weather_code;

        let description;
        let photo;

        if ([95, 96, 99].includes(code)) {

            description = "Thunderstorm ⛈️";
            photo = weatherPhotos.storm;

        } else if (
            current.snowfall > 0 ||
            [71, 73, 75, 77, 85, 86].includes(code)
        ) {

            description = "Snowing ❄️";
            photo = weatherPhotos.snow;

        } else if (
            current.rain > 0 ||
            [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)
        ) {

            description = "Raining 🌧️";
            photo = weatherPhotos.rain;

        } else if ([0, 1].includes(code)) {

            description = current.is_day
                ? "Sunny ☀️"
                : "Clear Night 🌙";

            photo = weatherPhotos.sunny;

        } else if ([2, 3].includes(code)) {

            description = "Cloudy ☁️";
            photo = weatherPhotos.cloudy;

        } else {

            description = "Foggy 🌫️";
            photo = weatherPhotos.cloudy;

        }

        // 6. Display weather and photograph
        weatherDescription.textContent = description;
        weatherImage.src = photo;

        message.textContent = "Weather successfully updated!";

    } catch (error) {

        console.error(error);
        message.textContent = error.message;

    } finally {

        searchButton.disabled = false;

    }
}

// LIVE DIGITAL CLOCK

function updateClock() {

    const now = new Date();

    const time = now.toLocaleTimeString("en-CA", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
    });

    const date = now.toLocaleDateString("en-CA", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    });

    document.getElementById("currentTime").textContent = time;

    document.getElementById("currentDate").textContent = date;
}

// Update immediately
updateClock();

// Update every second
setInterval(updateClock, 1000);


// Load Calgary automatically
cityInput.value = "Calgary";
getWeather();
