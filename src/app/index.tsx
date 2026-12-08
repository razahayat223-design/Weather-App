import { useCallback, useEffect, useState } from "react";

import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

// WEATHER DATA TYPES
type WeatherData = {
  current: {
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    weather_code: number;
    wind_speed_10m: number;
  };
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    weather_code: number[];
  };
};

type LocationResult = {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  admin1?: string;
};

type GeocodingResponse = {
  results?: LocationResult[];
};

type Screen = "Home" | "Forecast" | "Settings";
type ForecastTab = "Today" | "Tomorrow" | "7 Days";

// WEATHER CONDITION
function getCondition(code: number) {
  if (code === 0) return "Sunny";
  if (code <= 3) return "Partly Cloudy";
  if (code <= 48) return "Foggy";
  if (code <= 67) return "Rainy";
  if (code <= 77) return "Snowy";
  if (code <= 82) return "Rain Showers";
  if (code <= 86) return "Snow Showers";
  if (code >= 95) return "Thunderstorm";
  return "Unknown";
}

// WEATHER ICON
function getWeatherIcon(code: number) {
  if (code === 0) return "☀️";
  if (code <= 2) return "🌤️";
  if (code === 3) return "☁️";
  if (code <= 48) return "🌫️";
  if (code <= 67) return "🌧️";
  if (code <= 77) return "❄️";
  if (code <= 82) return "🌦️";
  if (code <= 86) return "🌨️";
  if (code >= 95) return "⛈️";
  return "🌡️";
}

export default function Index() {
  const user_name = "Raza";

  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchText, setSearchText] = useState("");
  const [locations, setLocations] = useState<LocationResult[]>([]);
  const [city, setCity] = useState("Skardu");

  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");

  // TOP NAVIGATION
  const [activeScreen, setActiveScreen] = useState<Screen>("Home");

  // FORECAST NAVIGATION
  const [selectedTab, setSelectedTab] = useState<ForecastTab>("Today");

  // FETCH WEATHER
  const getWeather = useCallback(
    async (latitude: number, longitude: number, cityName: string) => {
      try {
        setLoading(true);
        setError("");

        const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;

        const response = await fetch(url);

        if (!response.ok) {
          throw new Error("Weather request failed");
        }

        const data: WeatherData = await response.json();

        setWeather(data);
        setCity(cityName);
      } catch {
        setError("Unable to load weather data. Check your internet.");
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  // SEARCH CITY
  const searchCity = async () => {
    const query = searchText.trim();

    if (query.length < 2) {
      setSearchError("Enter at least 2 characters");
      return;
    }

    try {
      setSearching(true);
      setSearchError("");
      setLocations([]);

      const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`;

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Search request failed");
      }

      const data: GeocodingResponse = await response.json();

      if (!data.results || data.results.length === 0) {
        setSearchError("No city found!");
        return;
      }

      setLocations(data.results);
    } catch {
      setSearchError("Unable to search. Check your internet.");
    } finally {
      setSearching(false);
    }
  };

  // SELECT CITY
  const selectCity = (location: LocationResult) => {
    setSearchText("");
    setLocations([]);
    setSearchError("");

    getWeather(location.latitude, location.longitude, location.name);
  };

  // INITIAL WEATHER
  useEffect(() => {
    getWeather(35.2971, 75.6333, "Skardu");
  }, [getWeather]);

  // REUSABLE WEATHER DETAILS
  const WeatherDetails = () => {
    if (!weather || loading || error) return null;

    return (
      <View style={styles.detailsCard}>
        <Text style={styles.sectionTitle}>Weather Details</Text>

        <View style={styles.detailsGrid}>
          <View style={styles.detailBox}>
            <Text style={styles.detailIcon}>🌡️</Text>
            <Text style={styles.detailLabel}>Feels Like</Text>
            <Text style={styles.detailValue}>
              {weather.current.apparent_temperature}°C
            </Text>
          </View>

          <View style={styles.detailBox}>
            <Text style={styles.detailIcon}>💧</Text>
            <Text style={styles.detailLabel}>Humidity</Text>
            <Text style={styles.detailValue}>
              {weather.current.relative_humidity_2m}%
            </Text>
          </View>

          <View style={styles.detailBox}>
            <Text style={styles.detailIcon}>💨</Text>
            <Text style={styles.detailLabel}>Wind Speed</Text>
            <Text style={styles.detailValue}>
              {weather.current.wind_speed_10m} km/h
            </Text>
          </View>
        </View>
      </View>
    );
  };

  // TOP NAVIGATION BUTTON
  const NavigationButton = ({ name, icon }: { name: Screen; icon: string }) => (
    <Pressable
      onPress={() => setActiveScreen(name)}
      style={[
        styles.navButton,
        activeScreen === name && styles.activeNavButton,
      ]}
    >
      <Text style={styles.navIcon}>{icon}</Text>
      <Text
        style={[styles.navText, activeScreen === name && styles.activeNavText]}
      >
        {name}
      </Text>
    </Pressable>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#102C5C" />

      {/* DECORATIVE BACKGROUND */}
      <View style={styles.backgroundCircle} />
      <View style={styles.backgroundCircle2} />

      {/* HEADER */}
      <View style={styles.header}>
        <View>
          <Text style={styles.appName}>☁ WEATHER APP</Text>
          <Text style={styles.welcome}>Hello {user_name} 👋</Text>
          <Text style={styles.subtitle}>Discover the weather around you</Text>
        </View>

        <View style={styles.headerIcon}>
          <Text style={styles.headerEmoji}>🌤️</Text>
        </View>
      </View>

      {/* SCREEN CONTENT */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* HOME SCREEN */}
        {activeScreen === "Home" && (
          <View>
            <Text style={styles.screenTitle}>Current Weather</Text>

            {/* SEARCH */}
            <View style={styles.searchContainer}>
              <TextInput
                style={styles.searchInput}
                placeholder="🔍 Search city..."
                placeholderTextColor="#9BAEC9"
                value={searchText}
                onChangeText={(text) => {
                  setSearchText(text);
                  setSearchError("");
                  setLocations([]);
                }}
                onSubmitEditing={searchCity}
                returnKeyType="search"
              />

              <Pressable
                style={styles.searchButton}
                onPress={searchCity}
                disabled={searching}
              >
                <Text style={styles.searchButtonText}>
                  {searching ? "..." : "Search"}
                </Text>
              </Pressable>
            </View>

            {searchError !== "" && (
              <Text style={styles.errorText}>{searchError}</Text>
            )}

            {/* CITY SUGGESTIONS */}
            {locations.map((location) => (
              <Pressable
                key={location.id}
                style={styles.locationItem}
                onPress={() => selectCity(location)}
              >
                <Text style={styles.locationName}>📍 {location.name}</Text>
                <Text style={styles.locationCountry}>
                  {location.admin1
                    ? `${location.admin1}, ${location.country}`
                    : location.country}
                </Text>
              </Pressable>
            ))}

            {/* CURRENT WEATHER CARD */}
            <View style={styles.weatherCard}>
              <Text style={styles.cardLabel}>CURRENT LOCATION</Text>
              <Text style={styles.cityName}>📍 {city}</Text>

              {loading ? (
                <ActivityIndicator
                  size="large"
                  color="white"
                  style={{ marginTop: 20 }}
                />
              ) : error ? (
                <Text style={styles.weatherCondition}>{error}</Text>
              ) : weather ? (
                <>
                  <Text style={styles.weatherIcon}>
                    {getWeatherIcon(weather.current.weather_code)}
                  </Text>

                  <Text style={styles.temperature}>
                    {weather.current.temperature_2m}°
                    <Text style={styles.celsius}>C</Text>
                  </Text>

                  <Text style={styles.weatherCondition}>
                    {getCondition(weather.current.weather_code)}
                  </Text>

                  <Text style={styles.feelsLike}>
                    Feels like {weather.current.apparent_temperature}°C
                  </Text>
                </>
              ) : null}
            </View>

            {/* THREE DAY PREVIEW */}
            {weather && !loading && !error && (
              <>
                <Text style={styles.sectionTitle}>Upcoming Weather</Text>

                <View style={styles.forecastPreview}>
                  {weather.daily.time.slice(0, 3).map((day, index) => (
                    <View key={day} style={styles.previewItem}>
                      <Text style={styles.previewDay}>
                        {index === 0
                          ? "Today"
                          : index === 1
                            ? "Tomorrow"
                            : day.slice(5)}
                      </Text>

                      <Text style={styles.previewIcon}>
                        {getWeatherIcon(weather.daily.weather_code[index])}
                      </Text>

                      <Text style={styles.previewTemp}>
                        {weather.daily.temperature_2m_max[index]}°
                      </Text>
                    </View>
                  ))}
                </View>

                <WeatherDetails />

                <Pressable
                  style={styles.viewForecastButton}
                  onPress={() => setActiveScreen("Forecast")}
                >
                  <Text style={styles.viewForecastText}>
                    View Full Forecast →
                  </Text>
                </Pressable>
              </>
            )}
          </View>
        )}

        {/* FORECAST SCREEN */}
        {activeScreen === "Forecast" && (
          <View>
            <Text style={styles.screenTitle}>Weather Forecast</Text>
            <Text style={styles.screenSubtitle}>
              Weather information for {city}
            </Text>

            {loading ? (
              <ActivityIndicator size="large" color="#8BC9FF" />
            ) : error ? (
              <Text style={styles.errorText}>{error}</Text>
            ) : weather ? (
              <>
                {/* FORECAST TABS */}
                <View style={styles.forecastTabs}>
                  {(["Today", "Tomorrow", "7 Days"] as const).map((tab) => (
                    <Pressable
                      key={tab}
                      onPress={() => setSelectedTab(tab)}
                      style={[
                        styles.forecastTab,
                        selectedTab === tab && styles.activeForecastTab,
                      ]}
                    >
                      <Text
                        style={[
                          styles.forecastTabText,
                          selectedTab === tab && styles.activeForecastTabText,
                        ]}
                      >
                        {tab}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                {/* TODAY */}
                {selectedTab === "Today" && (
                  <View style={styles.forecastCard}>
                    <Text style={styles.forecastMainIcon}>
                      {getWeatherIcon(weather.current.weather_code)}
                    </Text>

                    <Text style={styles.forecastMainTemp}>
                      {weather.current.temperature_2m}°C
                    </Text>

                    <Text style={styles.forecastMainCondition}>
                      {getCondition(weather.current.weather_code)}
                    </Text>

                    <View style={styles.forecastInfo}>
                      <Text style={styles.forecastInfoText}>
                        💧 Humidity: {weather.current.relative_humidity_2m}%
                      </Text>
                      <Text style={styles.forecastInfoText}>
                        💨 Wind: {weather.current.wind_speed_10m} km/h
                      </Text>
                      <Text style={styles.forecastInfoText}>
                        🌡️ Feels like: {weather.current.apparent_temperature}°C
                      </Text>
                    </View>
                  </View>
                )}

                {/* TOMORROW */}
                {selectedTab === "Tomorrow" && (
                  <View style={styles.forecastCard}>
                    <Text style={styles.forecastMainIcon}>
                      {getWeatherIcon(weather.daily.weather_code[1])}
                    </Text>

                    <Text style={styles.forecastMainCondition}>
                      {getCondition(weather.daily.weather_code[1])}
                    </Text>

                    <Text style={styles.forecastMainTemp}>
                      {weather.daily.temperature_2m_max[1]}°C
                    </Text>

                    <Text style={styles.forecastInfoText}>
                      Minimum: {weather.daily.temperature_2m_min[1]}°C
                    </Text>
                  </View>
                )}

                {/* SEVEN DAYS */}
                {selectedTab === "7 Days" && (
                  <View style={styles.weeklyCard}>
                    <Text style={styles.sectionTitle}>7 Days Weather</Text>

                    {weather.daily.time.map((day, index) => (
                      <View key={day} style={styles.weeklyRow}>
                        <Text style={styles.weeklyDate}>{day}</Text>

                        <Text style={styles.weeklyIcon}>
                          {getWeatherIcon(weather.daily.weather_code[index])}
                        </Text>

                        <Text style={styles.weeklyCondition}>
                          {getCondition(weather.daily.weather_code[index])}
                        </Text>

                        <Text style={styles.weeklyTemp}>
                          {weather.daily.temperature_2m_max[index]}°/
                          {weather.daily.temperature_2m_min[index]}°
                        </Text>
                      </View>
                    ))}
                  </View>
                )}
              </>
            ) : null}
          </View>
        )}

        {/* SETTINGS SCREEN */}
        {activeScreen === "Settings" && (
          <View>
            <Text style={styles.screenTitle}>Settings</Text>
            <Text style={styles.screenSubtitle}>
              Customize your weather app
            </Text>

            <View style={styles.settingsCard}>
              <Text style={styles.settingsIcon}>🌤️</Text>
              <Text style={styles.settingsHeading}>Weather App</Text>
              <Text style={styles.settingsDescription}>
                Your personal weather companion.
              </Text>

              <View style={styles.settingsDivider} />

              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>📍 Current City</Text>
                <Text style={styles.settingValue}>{city}</Text>
              </View>

              <View style={styles.settingsDivider} />

              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>🌡️ Temperature</Text>
                <Text style={styles.settingValue}>Celsius (°C)</Text>
              </View>

              <View style={styles.settingsDivider} />

              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>🌐 Weather API</Text>
                <Text style={styles.settingValue}>Open-Meteo</Text>
              </View>

              <View style={styles.settingsDivider} />

              <Text style={styles.aboutTitle}>About Application</Text>
              <Text style={styles.aboutDescription}>
                This application provides current weather, city searching, and
                daily weather forecasts using live weather data.
              </Text>
            </View>
          </View>
        )}

        <Text style={styles.footer}>Made with ❤️ for weather lovers</Text>
      </ScrollView>
      {/* BOTTOM NAVIGATION */}
      <View style={styles.bottomNavigation}>
        <Pressable
          style={styles.bottomNavItem}
          onPress={() => setActiveScreen("Home")}
        >
          <Text
            style={[
              styles.bottomNavIcon,
              activeScreen === "Home" && styles.selectedBottomIcon,
            ]}
          >
            🏠
          </Text>
          <Text
            style={[
              styles.bottomNavText,
              activeScreen === "Home" && styles.selectedBottomText,
            ]}
          >
            Home
          </Text>
        </Pressable>

        <Pressable
          style={styles.bottomNavItem}
          onPress={() => setActiveScreen("Forecast")}
        >
          <Text
            style={[
              styles.bottomNavIcon,
              activeScreen === "Forecast" && styles.selectedBottomIcon,
            ]}
          >
            📅
          </Text>
          <Text
            style={[
              styles.bottomNavText,
              activeScreen === "Forecast" && styles.selectedBottomText,
            ]}
          >
            Forecast
          </Text>
        </Pressable>

        <Pressable
          style={styles.bottomNavItem}
          onPress={() => setActiveScreen("Settings")}
        >
          <Text
            style={[
              styles.bottomNavIcon,
              activeScreen === "Settings" && styles.selectedBottomIcon,
            ]}
          >
            ⚙️
          </Text>
          <Text
            style={[
              styles.bottomNavText,
              activeScreen === "Settings" && styles.selectedBottomText,
            ]}
          >
            Settings
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

// STYLES
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#102C5C",
    paddingTop: 45,
    overflow: "hidden",
  },

  backgroundCircle: {
    position: "absolute",
    top: 130,
    right: -100,
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: "#245B94",
    opacity: 0.35,
  },

  backgroundCircle2: {
    position: "absolute",
    bottom: 80,
    left: -120,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: "#3479B5",
    opacity: 0.2,
  },

  header: {
    paddingHorizontal: 20,
    paddingVertical: 18,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  appName: {
    color: "#8BC9FF",
    fontSize: 13,
    fontWeight: "bold",
    letterSpacing: 2,
  },

  welcome: {
    color: "white",
    fontSize: 25,
    fontWeight: "bold",
    marginTop: 8,
  },

  subtitle: {
    color: "#B8D5F2",
    fontSize: 13,
    marginTop: 5,
  },

  headerIcon: {
    width: 58,
    height: 58,
    borderRadius: 20,
    backgroundColor: "#244B7C",
    alignItems: "center",
    justifyContent: "center",
  },

  headerEmoji: {
    fontSize: 32,
  },

  navigation: {
    flexDirection: "row",
    marginHorizontal: 15,
    marginTop: 10,
    marginBottom: 15,
    padding: 6,
    borderRadius: 18,
    backgroundColor: "#1B416F",
    justifyContent: "space-around",
  },

  navButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 11,
    borderRadius: 14,
  },

  activeNavButton: {
    backgroundColor: "#70B9F5",
  },

  navIcon: {
    fontSize: 18,
  },

  navText: {
    color: "#C5D8EC",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 4,
  },

  activeNavText: {
    color: "#102C5C",
    fontWeight: "bold",
  },

  scroll: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 18,
    paddingBottom: 35,
  },

  screenTitle: {
    color: "white",
    fontSize: 23,
    fontWeight: "bold",
    marginTop: 12,
    marginBottom: 8,
  },

  screenSubtitle: {
    color: "#B8D5F2",
    fontSize: 14,
    marginBottom: 18,
  },

  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 15,
    marginBottom: 12,
  },

  searchInput: {
    flex: 1,
    height: 48,
    backgroundColor: "#244B7C",
    borderRadius: 14,
    paddingHorizontal: 14,
    color: "white",
    borderWidth: 1,
    borderColor: "#4778A9",
  },

  searchButton: {
    height: 48,
    paddingHorizontal: 16,
    backgroundColor: "#70B9F5",
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },

  searchButtonText: {
    color: "#102C5C",
    fontWeight: "bold",
  },

  errorText: {
    color: "#FFB4B4",
    marginVertical: 10,
  },

  locationItem: {
    padding: 13,
    backgroundColor: "#244B7C",
    borderBottomWidth: 1,
    borderColor: "#527BA5",
    borderRadius: 10,
    marginBottom: 5,
  },

  locationName: {
    color: "white",
    fontSize: 15,
    fontWeight: "bold",
  },

  locationCountry: {
    color: "#C5D8EC",
    fontSize: 12,
    marginTop: 4,
  },

  weatherCard: {
    marginTop: 12,
    minHeight: 310,
    borderRadius: 30,
    padding: 23,
    backgroundColor: "#347CB7",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#73B9ED",
  },

  cardLabel: {
    color: "#D5EBFF",
    fontSize: 12,
    letterSpacing: 2,
    fontWeight: "bold",
  },

  cityName: {
    color: "white",
    fontSize: 23,
    fontWeight: "bold",
    marginTop: 12,
  },

  weatherIcon: {
    fontSize: 65,
    marginTop: 12,
  },

  temperature: {
    color: "white",
    fontSize: 62,
    fontWeight: "bold",
  },

  celsius: {
    fontSize: 32,
  },

  weatherCondition: {
    color: "white",
    fontSize: 19,
    fontWeight: "600",
  },

  feelsLike: {
    color: "#D5EBFF",
    fontSize: 13,
    marginTop: 8,
  },

  sectionTitle: {
    color: "white",
    fontSize: 19,
    fontWeight: "bold",
    marginTop: 25,
    marginBottom: 14,
  },

  forecastPreview: {
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: "#244B7C",
    padding: 18,
    borderRadius: 22,
  },

  previewItem: {
    alignItems: "center",
    gap: 9,
  },

  previewDay: {
    color: "#D5EBFF",
    fontSize: 13,
  },

  previewIcon: {
    fontSize: 28,
  },

  previewTemp: {
    color: "white",
    fontSize: 19,
    fontWeight: "bold",
  },

  detailsCard: {
    backgroundColor: "#244B7C",
    padding: 17,
    borderRadius: 22,
    marginTop: 10,
  },

  detailsGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },

  detailBox: {
    flex: 1,
    alignItems: "center",
    gap: 7,
  },

  detailIcon: {
    fontSize: 25,
  },

  detailLabel: {
    color: "#B8D5F2",
    fontSize: 11,
  },

  detailValue: {
    color: "white",
    fontWeight: "bold",
    fontSize: 13,
  },

  viewForecastButton: {
    backgroundColor: "#70B9F5",
    padding: 15,
    borderRadius: 15,
    marginTop: 18,
    alignItems: "center",
  },

  viewForecastText: {
    color: "#102C5C",
    fontWeight: "bold",
    fontSize: 15,
  },

  forecastTabs: {
    flexDirection: "row",
    backgroundColor: "#244B7C",
    borderRadius: 15,
    padding: 5,
    marginTop: 12,
    marginBottom: 18,
  },

  forecastTab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: 11,
  },

  activeForecastTab: {
    backgroundColor: "#70B9F5",
  },

  forecastTabText: {
    color: "white",
    fontSize: 13,
  },

  activeForecastTabText: {
    color: "#102C5C",
    fontWeight: "bold",
  },

  forecastCard: {
    backgroundColor: "#347CB7",
    borderRadius: 25,
    padding: 25,
    alignItems: "center",
    marginTop: 8,
  },

  forecastMainIcon: {
    fontSize: 65,
  },

  forecastMainTemp: {
    color: "white",
    fontSize: 43,
    fontWeight: "bold",
    marginTop: 8,
  },

  forecastMainCondition: {
    color: "white",
    fontSize: 19,
    marginTop: 8,
  },

  forecastInfo: {
    width: "100%",
    marginTop: 25,
    gap: 15,
  },

  forecastInfoText: {
    color: "#E2F1FF",
    fontSize: 14,
    textAlign: "center",
  },

  weeklyCard: {
    backgroundColor: "#244B7C",
    padding: 15,
    borderRadius: 20,
    marginTop: 8,
  },

  weeklyRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#47678C",
    gap: 5,
  },

  weeklyDate: {
    flex: 1.2,
    color: "white",
    fontSize: 12,
  },

  weeklyIcon: {
    fontSize: 20,
    flex: 0.6,
    textAlign: "center",
  },

  weeklyCondition: {
    flex: 1.4,
    color: "#C5D8EC",
    fontSize: 11,
  },

  weeklyTemp: {
    flex: 1,
    color: "white",
    fontSize: 12,
    fontWeight: "bold",
    textAlign: "right",
  },

  settingsCard: {
    backgroundColor: "#244B7C",
    borderRadius: 23,
    padding: 22,
    marginTop: 15,
  },

  settingsIcon: {
    fontSize: 55,
    textAlign: "center",
  },

  settingsHeading: {
    color: "white",
    fontSize: 23,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 10,
  },

  settingsDescription: {
    color: "#C5D8EC",
    textAlign: "center",
    marginTop: 8,
  },

  settingsDivider: {
    height: 1,
    backgroundColor: "#52749A",
    marginVertical: 18,
  },

  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },

  settingLabel: {
    color: "white",
    fontSize: 13,
  },

  settingValue: {
    color: "#8BC9FF",
    fontSize: 13,
    fontWeight: "bold",
  },

  aboutTitle: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
  },

  aboutDescription: {
    color: "#C5D8EC",
    fontSize: 13,
    lineHeight: 22,
    marginTop: 10,
  },

  footer: {
    color: "#8BAFD3",
    textAlign: "center",
    marginTop: 30,
    marginBottom: 15,
    fontSize: 12,
  },
  bottomNavigation: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: "#193C68",
    paddingVertical: 12,
    paddingBottom: 22,
    borderTopWidth: 1,
    borderTopColor: "#41658B",
  },

  bottomNavItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },

  bottomNavIcon: {
    fontSize: 23,
    opacity: 0.65,
  },

  bottomNavText: {
    color: "#B8D5F2",
    fontSize: 12,
  },

  selectedBottomIcon: {
    opacity: 1,
  },

  selectedBottomText: {
    color: "#8BC9FF",
    fontWeight: "bold",
  },
});
