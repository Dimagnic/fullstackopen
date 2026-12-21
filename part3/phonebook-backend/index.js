// carga las variables del archivo .env; va primero para que el modelo ya las encuentre
require('dotenv').config()

const express = require('express')
const morgan = require('morgan')
const cors = require('cors')
const Person = require('./models/person')
const app = express()

// permite que el frontend, que corre en otro puerto, le hable a este servidor
app.use(cors())

// entrega los archivos del frontend que están en la carpeta dist
app.use(express.static('dist'))

// permite leer el JSON que llega en las peticiones (queda en request.body)
app.use(express.json())

// token propio: devuelve como texto los datos que llegan en la petición
morgan.token('body', (request, response) => {
  return JSON.stringify(request.body)
})

// escribe cada petición en la consola: el formato tiny, más el body al final
app.use(morgan(':method :url :status :res[content-length] - :response-time ms :body'))

// la lista vieja; las rutas que todavía no usan la base de datos la siguen usando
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

// genera un id al azar, como texto; el rango es grande para que casi nunca se repita
const generateId = () => {
  return String(Math.floor(Math.random() * 1000000000))
}

// responde la lista completa, leída de la base de datos
app.get('/api/persons', (request, response) => {
  Person.find({}).then(persons => {
    response.json(persons)
  })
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

// agrega una persona nueva con los datos que llegan en la petición
app.post('/api/persons', (request, response) => {
  const body = request.body

  // falta el nombre o el número: se rechaza la petición
  if (!body.name || !body.number) {
    return response.status(400).json({ error: 'name or number missing' })
  }

  // true si ya hay alguien con ese mismo nombre
  const alreadyExists = persons.some(person => person.name === body.name)

  if (alreadyExists) {
    return response.status(400).json({ error: 'name must be unique' })
  }

  const person = {
    id: generateId(),
    name: body.name,
    number: body.number
  }

  persons = persons.concat(person)

  // responde la persona creada, ya con su id
  response.json(person)
})

// en internet el servicio asigna el puerto; en tu computadora se usa el 3001
const PORT = process.env.PORT || 3001
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
