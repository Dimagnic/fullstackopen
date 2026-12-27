const dummy = (blogs) => {
  return 1
}

const totalLikes = (blogs) => {
  return blogs.reduce((sum, blog) => sum + blog.likes, 0)
}

const favoriteBlog = (blogs) => {
  return blogs.reduce((favorito, blog) =>
    blog.likes > favorito.likes ? blog : favorito
  )
}

const mostBlogs = (blogs) => {
  const contador = {}

  blogs.forEach(blog => {
    contador[blog.author] = (contador[blog.author] || 0) + 1
  })

  const [author, cantidad] = Object.entries(contador).reduce((mayor, actual) =>
    actual[1] > mayor[1] ? actual : mayor
  )

  return { author, blogs: cantidad }
}


const mostLikes = (blogs) => {
  const contador = {}

  blogs.forEach(blog => {
    contador[blog.author] = (contador[blog.author] || 0) + blog.likes
  })

  const [author, cantidad] = Object.entries(contador).reduce((mayor, actual) =>
    actual[1] > mayor[1] ? actual : mayor
  )

  return { author, likes: cantidad }
}

module.exports = {
  dummy,
  totalLikes,
  favoriteBlog,
  mostBlogs,
  mostLikes
}