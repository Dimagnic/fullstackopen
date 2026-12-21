const express = require('express')
const app = express()

// la lista de personas; por ahora vive en el código del servidor
let persons = [
  {
    id: '1',
    name: 'Arto Hellas',
    number: '040-123456'
  },
  {
    id: '2',
    name: 'Ada Lovelace',
    number: '39-44-5323523'
  },
  {
    id: '3',
    name: 'Dan Abramov',
    number: '12-43-234345'
  },
  {
    id: '4',
    name: 'Mary Poppendieck',
    number: '39-23-6423122'
  }
]

// responde la lista completa en formato JSON
app.get('/api/persons', (request, response) => {
  response.json(persons)
})

// muestra cuántas personas hay y la fecha y hora de la petición
app.get('/info', (request, response) => {
  response.send(`
    <p>Phonebook has info for ${persons.length} people</p>
    <p>${new Date()}</p>
  `)
})

// responde una sola persona, buscada por su id
app.get('/api/persons/:id', (request, response) => {
  // el id llega en la dirección, como texto
  const id = request.params.id
  const person = persons.find(person => person.id === id)

  if (person) {
    response.json(person)
  } else {
    // no hay nadie con ese id
    response.status(404).end()
  }
})

// borra a la persona con ese id
app.delete('/api/persons/:id', (request, response) => {
  const id = request.params.id
  // la lista se queda con todas las personas menos la de ese id
  persons = persons.filter(person => person.id !== id)

  // 204: se hizo, y no hay contenido que devolver
  response.status(204).end()
})

const PORT = 3001
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
