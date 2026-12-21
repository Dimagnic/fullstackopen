import { useState, useEffect } from 'react'
import personService from './services/persons'

const Notification = (props) => {
  // sin mensaje no se muestra nada
  if (props.message === null) {
    return null
  }

  // type es 'notification' o 'error', y coincide con la clase del CSS
  return (
    <div className={props.message.type}>
      {props.message.text}
    </div>
  )
}

const Filter = (props) => {
  return (
    <div>
      filter shown with <input value={props.value} onChange={props.onChange} />
    </div>
  )
}

const PersonForm = (props) => {
  return (
    <form onSubmit={props.onSubmit}>
      <div>
        name: <input value={props.newName} onChange={props.handleNameChange} />
      </div>
      <div>
        number: <input value={props.newNumber} onChange={props.handleNumberChange} />
      </div>
      <div>
        <button type="submit">add</button>
      </div>
    </form>
  )
}

const Person = (props) => {
  return (
    <p>
      {props.person.name} {props.person.number}{' '}
      <button onClick={() => props.deletePerson(props.person)}>delete</button>
    </p>
  )
}

const Persons = (props) => {
  return (
    <div>
      {props.persons.map(person =>
        <Person
          key={person.id}
          person={person}
          deletePerson={props.deletePerson}
        />
      )}
    </div>
  )
}

const App = () => {
  const [persons, setPersons] = useState([])
  const [newName, setNewName] = useState('')
  const [newNumber, setNewNumber] = useState('')
  const [filter, setFilter] = useState('')
  const [message, setMessage] = useState(null)

  // pide las personas al servidor una sola vez, al cargar la página
  useEffect(() => {
    personService
      .getAll()
      .then(initialPersons => {
        setPersons(initialPersons)
      })
  }, [])

  // muestra el mensaje y lo quita después de 5 segundos
  // si no se indica el tipo, es un mensaje de éxito
  const showMessage = (text, type = 'notification') => {
    setMessage({ text, type })
    setTimeout(() => {
      setMessage(null)
    }, 5000)
  }

  // guarda en newName lo que se va escribiendo en el campo name
  const handleNameChange = (event) => {
    setNewName(event.target.value)
  }

  // guarda en newNumber lo que se va escribiendo en el campo number
  const handleNumberChange = (event) => {
    setNewNumber(event.target.value)
  }

  // guarda en filter lo que se va escribiendo en el buscador
  const handleFilterChange = (event) => {
    setFilter(event.target.value)
  }

  const addPerson = (event) => {
    // evita que la página se recargue al enviar el formulario
    event.preventDefault()

    // la persona que ya tiene ese nombre, o undefined si no hay ninguna
    const existingPerson = persons.find(person => person.name === newName)

    if (existingPerson) {
      const confirmed = window.confirm(
        `${newName} is already added to phonebook, replace the old number with a new one?`
      )

      // si el usuario cancela, no se hace nada
      if (!confirmed) {
        return
      }

      // copia de la persona con el número nuevo, sin modificar la original
      const changedPerson = { ...existingPerson, number: newNumber }

      // actualiza en el servidor y, cuando responde, la reemplaza en el estado
      personService
        .update(existingPerson.id, changedPerson)
        .then(returnedPerson => {
          setPersons(persons.map(person =>
            person.id === existingPerson.id ? returnedPerson : person
          ))
          showMessage(`Updated ${returnedPerson.name}`)
          setNewName('')
          setNewNumber('')
        })
        .catch(error => {
          if (error.response && error.response.status === 404) {
            // 404: esa persona ya no existe en el servidor
            showMessage(
              `Information of ${existingPerson.name} has already been removed from server`,
              'error'
            )
            // se quita también de la lista, porque ya no existe
            setPersons(persons.filter(person => person.id !== existingPerson.id))
          } else if (error.response) {
            // otro error, como un número inválido: se muestra el mensaje del servidor
            showMessage(error.response.data.error, 'error')
          } else {
            // el servidor no respondió
            showMessage('Could not reach the server', 'error')
          }
        })

      return
    }

    // ya no lleva id: el servidor lo genera
    const personObject = {
      name: newName,
      number: newNumber
    }

    // manda la persona al servidor y, cuando responde, la agrega al estado
    personService
      .create(personObject)
      .then(returnedPerson => {
        // returnedPerson es la persona ya guardada, con su id
        setPersons(persons.concat(returnedPerson))
        showMessage(`Added ${returnedPerson.name}`)
        setNewName('')
        setNewNumber('')
      })
      .catch(error => {
        // el servidor rechazó a la persona: se muestra en rojo el mensaje que mandó
        showMessage(error.response.data.error, 'error')
      })
  }

  const deletePerson = (person) => {
    // si el usuario cancela, no se hace nada
    if (!window.confirm(`Delete ${person.name}?`)) {
      return
    }

    // borra en el servidor y, cuando responde, la quita del estado
    personService
      .remove(person.id)
      .then(() => {
        // se queda con todas las personas que no tienen ese id
        setPersons(persons.filter(p => p.id !== person.id))
      })
  }

  // solo las personas cuyo nombre contiene el texto del filtro, sin importar mayúsculas
  const personsToShow = persons.filter(person =>
    person.name.toLowerCase().includes(filter.toLowerCase())
  )

  return (
    <div>
      <h2>Phonebook</h2>
      <Notification message={message} />
      <Filter value={filter} onChange={handleFilterChange} />
      <h3>Add a new</h3>
      <PersonForm
        onSubmit={addPerson}
        newName={newName}
        handleNameChange={handleNameChange}
        newNumber={newNumber}
        handleNumberChange={handleNumberChange}
      />
      <h3>Numbers</h3>
      <Persons persons={personsToShow} deletePerson={deletePerson} />
    </div>
  )
}

export default App
