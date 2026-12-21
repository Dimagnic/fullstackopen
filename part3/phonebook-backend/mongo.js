const mongoose = require('mongoose')
const dns = require('dns')
dns.setServers(['8.8.8.8', '1.1.1.1'])
// sin contraseña no se puede conectar: se avisa y se termina el programa
if (process.argv.length < 3) {
  console.log('give password as argument')
  process.exit(1)
}

// los datos llegan desde la línea de comandos
const password = process.argv[2]
const name = process.argv[3]
const number = process.argv[4]

// la dirección de tu base de datos; la contraseña entra por la variable
const url = `mongodb+srv://nicolasgontaro3_db_user:${password}@cluster0.hdqmxbw.mongodb.net/phonebookApp?retryWrites=true&w=majority&appName=Cluster0`

mongoose.set('strictQuery', false)
mongoose.connect(url)

// la forma que tiene cada persona en la base de datos
const personSchema = new mongoose.Schema({
  name: String,
  number: String,
})

const Person = mongoose.model('Person', personSchema)

if (process.argv.length === 3) {
  // solo llegó la contraseña: se muestra la lista completa
  Person.find({}).then(result => {
    console.log('phonebook:')
    result.forEach(person => {
      console.log(`${person.name} ${person.number}`)
    })
    mongoose.connection.close()
  })
} else if (process.argv.length === 5) {
  // llegaron nombre y número: se guarda la persona nueva
  const person = new Person({
    name: name,
    number: number,
  })

  person.save().then(result => {
    console.log(`added ${name} number ${number} to phonebook`)
    mongoose.connection.close()
  })
} else {
  // falta el nombre o el número, o sobran argumentos
  console.log('usage: node mongo.js <password> [<name> <number>]')
  mongoose.connection.close()
}
