const Country = (props) => {
  const country = props.country
  // capital viene como arreglo; se usa la primera (algunos territorios no tienen)
  const capital = country.capital ? country.capital[0] : null

  // el clima de la capital, o null mientras no llega
  const [weather, setWeather] = useState(null)

  useEffect(() => {
    // se borra el clima anterior, por si se cambió de país
    setWeather(null)

    // sin capital no hay nada que pedir
    if (!capital) {
      return
    }

    // la key se lee de la variable de entorno, no va escrita en el código
    const apiKey = import.meta.env.VITE_SOME_KEY

    axios
      .get(`https://api.openweathermap.org/data/2.5/weather?q=${capital}&appid=${apiKey}&units=metric`)
      .then(response => {
        setWeather(response.data)
      })
  }, [capital]) // se vuelve a ejecutar cuando cambia la capital, es decir, el país

  return (
    <div>
      <h2>{country.name.common}</h2>
      <div>capital {capital}</div>
      <div>area {country.area}</div>
      <h3>languages:</h3>
      <ul>
        {/* languages es un objeto; Object.values devuelve un arreglo con sus valores */}
        {Object.values(country.languages).map(language =>
          <li key={language}>{language}</li>
        )}
      </ul>
      <img src={country.flags.png} alt={country.flags.alt} width="200" />

      {/* el clima solo se muestra cuando ya llegó */}
      {weather === null ? null : (
        <div>
          <h3>Weather in {capital}</h3>
          <div>temperature {weather.main.temp} Celsius</div>
          <img
            src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
            alt={weather.weather[0].description}
          />
          <div>wind {weather.wind.speed} m/s</div>
        </div>
      )}
    </div>
  )
}
