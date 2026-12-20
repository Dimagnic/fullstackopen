  const addPerson = (event) => {
    // evita que la página se recargue al enviar el formulario
    event.preventDefault()

    // true si ya hay alguien con ese mismo nombre
    const alreadyExists = persons.some(person => person.name === newName)

    if (alreadyExists) {
      alert(`${newName} is already added to phonebook`)
      return
    }

    // ya no lleva id: el servidor lo genera
    const personObject = {
      name: newName,
      number: newNumber
    }

    // manda la persona al servidor y, cuando responde, la agrega al estado
    axios
      .post('http://localhost:3001/persons', personObject)
      .then(response => {
        // response.data es la persona ya guardada, con su id
        setPersons(persons.concat(response.data))
        setNewName('')
        setNewNumber('')
      })
  }
