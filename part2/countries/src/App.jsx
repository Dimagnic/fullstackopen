import { useState, useEffect } from 'react'
import axios from 'axios'

const Country = (props) => {
  const country = props.country

  return (
    <div>
      <h2>{country.name.common}</h2>
      <div>capital {country.capital}</div>
      <div>area {country.area}</div>
      <h3>languages:</h3>
      <ul>
        {/* languages es un objeto; Object.values devuelve un arreglo con sus valores */}
        {Object.values(country.languages).map(language =>
          <li key={language}>{language}</li>
        )}
      </ul>
      <img src={country.flags.png} alt={country.flags.alt} width="200" />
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

  // de 2 a 10 (o ninguna): solo los nombres
  return (
    <div>
      {props.countries.map(country =>
        <div key={country.name.common}>{country.name.common}</div>
      )}
    </div>
  )
}

const App = () => {
  const [countries, setCountries] = useState([])
  const [search, setSearch] = useState('')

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
  }

  // solo los países cuyo nombre común contiene el texto, sin importar mayúsculas
  const countriesToShow = countries.filter(country =>
    country.name.common.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <div>
        find countries <input value={search} onChange={handleSearchChange} />
      </div>
      {/* con el campo vacío no se muestra nada */}
      {search === '' ? null : <Countries countries={countriesToShow} />}
    </div>
  )
}

export default App
