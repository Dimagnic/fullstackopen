// usa servidores DNS públicos, para que tu computadora encuentre la dirección de Atlas
const dns = require('dns')
dns.setServers(['8.8.8.8', '1.1.1.1'])

const mongoose = require('mongoose')

mongoose.set('strictQuery', false)

// la dirección de la base de datos ya no va escrita: se lee del archivo .env
const url = process.env.MONGODB_URI

console.log('connecting to MongoDB')

mongoose.connect(url)
  .then(result => {
    console.log('connected to MongoDB')
  })
  .catch(error => {
    console.log('error connecting to MongoDB:', error.message)
  })

// la forma que tiene cada persona en la base de datos, con sus reglas
const personSchema = new mongoose.Schema({
  // el nombre es obligatorio y debe tener al menos 3 caracteres
  name: {
    type: String,
    minLength: 3,
    required: true,
  },
  // el número es obligatorio, de al menos 8 caracteres y con el formato correcto
  number: {
    type: String,
    minLength: 8,
    required: true,
    validate: {
      // de principio a fin: 2 o 3 dígitos, un guion y uno o más dígitos
      validator: (value) => {
        return /^\d{2,3}-\d+$/.test(value)
      },
      message: props => `${props.value} is not a valid phone number`
    },
  },
})

// al convertir una persona a JSON: _id pasa a ser id (como texto) y se quitan _id y __v
personSchema.set('toJSON', {
  transform: (document, returnedObject) => {
    returnedObject.id = returnedObject._id.toString()
    delete returnedObject._id
    delete returnedObject.__v
  }
})

module.exports = mongoose.model('Person', personSchema)
