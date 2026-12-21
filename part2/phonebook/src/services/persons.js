import axios from 'axios'

const baseUrl = 'http://localhost:3001/api/persons'

// pide todas las personas y devuelve solo los datos
const getAll = () => {
  const request = axios.get(baseUrl)
  return request.then(response => response.data)
}

// guarda una persona nueva y devuelve la que creó el servidor, con su id
const create = (newObject) => {
  const request = axios.post(baseUrl, newObject)
  return request.then(response => response.data)
}

// reemplaza en el servidor a la persona con ese id y devuelve la actualizada
const update = (id, newObject) => {
  const request = axios.put(`${baseUrl}/${id}`, newObject)
  return request.then(response => response.data)
}

// borra del servidor la persona con ese id
const remove = (id) => {
  const request = axios.delete(`${baseUrl}/${id}`)
  return request.then(response => response.data)
}

export default { getAll, create, update, remove }
