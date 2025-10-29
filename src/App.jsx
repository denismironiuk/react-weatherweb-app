import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [location, setLocation] = useState('')
  const [forecastData, setForecastData] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Определяем базовый адрес API
const apiUrl = 'https://weatherapp-server.weatherapp-server.svc.cluster.local:5000'

  // Загрузка данных из localStorage при старте
  useEffect(() => {
    const savedData = localStorage.getItem('forecastData')
    const savedLocation = localStorage.getItem('location')

    if (savedData && savedLocation) {
      setForecastData(JSON.parse(savedData))
      setLocation(savedLocation)
    }
  }, [])

  // Сохранение прогноза в localStorage
  useEffect(() => {
    if (forecastData.length > 0) {
      localStorage.setItem('forecastData', JSON.stringify(forecastData))
      localStorage.setItem('location', location)
    }
  }, [forecastData, location])

  const handleSearch = async (e) => {
    e.preventDefault()
    setError('')
    setForecastData([])
    setLoading(true)

    // Разделяем строку на город и страну
    const parts = location.split(',').map((p) => p.trim())
    const city = parts[0] || ''
    const country = parts[1] || ''

    if (!city || !country) {
      setError('Please enter both city and country (e.g. "Tel Aviv, Israel").')
      setLoading(false)
      return
    }

    try {
      const response = await fetch(`/search?city=${city}&country=${country}`)
      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Location not found.')
      } else {
        setForecastData(data.forecast || [])
      }
    } catch (err) {
      setError('Failed to connect to the server.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app">
      <main>
        <div className="forecast-wrapper">
          <h2>7-Day Weather Forecast</h2>

          <form onSubmit={handleSearch} style={{ marginBottom: '1rem' }}>
            <input
              type="text"
              placeholder='Enter location (e.g. "Tel Aviv, Israel")'
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
            <button type="submit">Search</button>
          </form>

          {loading && <p>Loading...</p>}
          {error && <p className="error">{error}</p>}

          {!error && !loading && forecastData.length > 0 && (
            <div className="wrapper-data">
              {forecastData.map((day, index) => (
                <div key={index} className="forecast-card">
                  <strong>{day.date}</strong>
                  <img
                    className="forecast-icon"
                    src={`http://openweathermap.org/img/wn/${day.icon}@2x.png`}
                    alt={day.description}
                  />
                  <p>{day.description}</p>
                  <p>🌡 Min: {day.temp_min}°C | Max: {day.temp_max}°C</p>
                  <p>💧 {day.humidity_min}% – {day.humidity_max}%</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <footer>
        <p style={{ textAlign: 'center', padding: '0.5rem', color: 'white' }}>
          &copy; 2025 Weather Labs
        </p>
      </footer>
    </div>
  )
}

export default App
