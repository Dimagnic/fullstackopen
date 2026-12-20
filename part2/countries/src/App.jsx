import { useState, useEffect } from 'react'
import axios from 'axios'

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

const Countries = (props) => {
  // más de 10 coincidencias: se pide ser más específico
  if (props.countries.length > 10) {
    return <div>Too many matches, specify another filter</div>
  }

  // una sola coincidencia: se muestran sus datos
  if (props.countries.length === 1) {
    return <Country country={props.countries[0]} />
  }

  // de 2 a 10 (o ninguna): los nombres, cada uno con su botón show
  return (
    <div>
      {props.countries.map(country =>
        <div key={country.name.common}>
          {country.name.common}{' '}
          <button onClick={() => props.showCountry(country)}>show</button>
        </div>
      )}
    </div>
  )
}

const App = () => {
  const [countries, setCountries] = useState([])
  const [search, setSearch] = useState('')
  // el país elegido con el botón show, o null si no hay ninguno
  const [selected, setSelected] = useState(null)

  // pide todos los países una sola vez, al cargar la página
  useEffect(() => {
    axios
      .get('https://studies.cs.helsinki.fi/restcountries/api/all')
      .then(response => {
        setCountries(response.data)
      })
  }, [])

  // guarda en search lo que se va escribiendo en el buscador
  const handleSearchChange = (event) => {
    setSearch(event.target.value)
    // si el usuario vuelve a escribir, se quita el país seleccionado
    setSelected(null)
  }

  // solo los países cuyo nombre común contiene el texto, sin importar mayúsculas
  const countriesToShow = countries.filter(country =>
    country.name.common.toLowerCase().includes(search.toLowerCase())
  )

  // decide qué se muestra debajo del buscador
  const content = () => {
    // con el campo vacío no se muestra nada
    if (search === '') {
      return null
    }

    // si se eligió un país con show, se muestra ese
    if (selected) {
      return <Country country={selected} />
    }

    return <Countries countries={countriesToShow} showCountry={setSelected} />
  }

  return (
    <div>
      <div>
        find countries <input value={search} onChange={handleSearchChange} />
      </div>
      {content()}
    </div>
  )
}

export default App
