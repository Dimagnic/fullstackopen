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

// responde la lista completa, leída de la base de datos
app.get('/api/persons', (request, response) => {
  Person.find({}).then(persons => {
    response.json(persons)
  })
})

// muestra cuántas personas hay en la base de datos y la fecha y hora de la petición
app.get('/info', (request, response, next) => {
  Person.countDocuments({})
    .then(count => {
      response.send(`
        <p>Phonebook has info for ${count} people</p>
        <p>${new Date()}</p>
      `)
    })
    // si algo falla, el error se pasa al manejador de errores
    .catch(error => next(error))
})

// responde una sola persona, buscada en la base de datos por su id
app.get('/api/persons/:id', (request, response, next) => {
  Person.findById(request.params.id)
    .then(person => {
      if (person) {
        response.json(person)
      } else {
        // no hay nadie con ese id
        response.status(404).end()
      }
    })
    // si algo falla, el error se pasa al manejador de errores
    .catch(error => next(error))
})

// borra de la base de datos a la persona con ese id
app.delete('/api/persons/:id', (request, response, next) => {
  Person.findByIdAndDelete(request.params.id)
    .then(result => {
      // 204: se hizo, y no hay contenido que devolver
      response.status(204).end()
    })
    // si algo falla, el error se pasa al manejador de errores
    .catch(error => next(error))
})

// guarda en la base de datos una persona nueva con los datos que llegan en la petición
app.post('/api/persons', (request, response, next) => {
  const body = request.body

  // falta el nombre o el número: se rechaza la petición
  if (!body.name || !body.number) {
    return response.status(400).json({ error: 'name or number missing' })
  }

  // no lleva id: MongoDB lo pone al guardar
  const person = new Person({
    name: body.name,
    number: body.number,
  })

  person.save()
    .then(savedPerson => {
      // responde la persona guardada, ya con su id
      response.json(savedPerson)
    })
    // si no cumple las reglas del schema, el error se pasa al manejador de errores
    .catch(error => next(error))
})

// cambia el nombre y el número de la persona con ese id
app.put('/api/persons/:id', (request, response, next) => {
  const { name, number } = request.body

  Person.findById(request.params.id)
    .then(person => {
      // no hay nadie con ese id
      if (!person) {
        return response.status(404).end()
      }

      person.name = name
      person.number = number

      // guarda los cambios y responde la persona ya actualizada
      return person.save().then(updatedPerson => {
        response.json(updatedPerson)
      })
    })
    // si algo falla, el error se pasa al manejador de errores
    .catch(error => next(error))
})

// responde 404 cuando se pide una dirección que no coincide con ninguna ruta
const unknownEndpoint = (request, response) => {
  response.status(404).send({ error: 'unknown endpoint' })
}

app.use(unknownEndpoint)

// atrapa los errores que las rutas pasan con next(error)
const errorHandler = (error, request, response, next) => {
  console.error(error.message)

  // el id no tiene el formato que usa MongoDB
  if (error.name === 'CastError') {
    return response.status(400).send({ error: 'malformatted id' })
  }

  // los datos no cumplen las reglas del schema
  if (error.name === 'ValidationError') {
    return response.status(400).json({ error: error.message })
  }

  // cualquier otro error se le deja al manejador de Express
  next(error)
}

// va al final, después de todas las rutas y de unknownEndpoint
app.use(errorHandler)

// en internet el servicio asigna el puerto; en tu computadora se usa el 3001
const PORT = process.env.PORT || 3001
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
