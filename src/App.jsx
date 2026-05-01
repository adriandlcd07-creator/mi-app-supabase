import { useState, useEffect } from "react"
import { supabase } from "./supabaseClient"

function App() {
  const [session, setSession] = useState(null)
  const [productos, setProductos] = useState([])
  const [nombre, setNombre] = useState("")
  const [precio, setPrecio] = useState("")
  const [stock, setStock] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  useEffect(() => {
    const init = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      setSession(session)

      if (session) {
        obtenerProductos()
      }
    }

    init()

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session)
        if (session) obtenerProductos()
      }
    )

    return () => listener.subscription.unsubscribe()
  }, [])

  //  OBTENER PRODUCTOS
  const obtenerProductos = async () => {
    const { data, error } = await supabase
      .from("productos")
      .select("*")

    if (error) {
      console.error("ERROR:", error.message)

      if (error.message.includes("Could not find the table")) {
        alert(" No existe la tabla 'productos' en Supabase")
      } else {
        alert(error.message)
      }

      return
    }

    setProductos(data || [])
  }

  //  AGREGAR PRODUCTO
  const agregarProducto = async () => {
    if (!nombre || !precio || !stock) {
      alert("Completa todos los campos")
      return
    }

    const { error } = await supabase.from("productos").insert([
      {
        nombre,
        precio: Number(precio),
        stock: Number(stock)
      }
    ])

    if (error) {
      alert(error.message)
      return
    }

    setNombre("")
    setPrecio("")
    setStock("")

    obtenerProductos()
  }

  //  VENDER
  const venderProducto = async (producto) => {
    if (producto.stock <= 0) {
      alert("Sin stock ")
      return
    }

    const { error } = await supabase
      .from("productos")
      .update({ stock: producto.stock - 1 })
      .eq("id", producto.id)

    if (error) {
      alert(error.message)
      return
    }

    obtenerProductos()
  }

  const logout = async () => {
    await supabase.auth.signOut()
  }

  const login = async () => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    })
    if (error) alert(error.message)
  }

  const register = async () => {
    const { error } = await supabase.auth.signUp({
      email,
      password
    })
    if (error) alert(error.message)
  }

  //  DASHBOARD
  if (session) {
    return (
      <div style={{
        padding: "20px",
        background: "#0f172a",
        minHeight: "100vh",
        color: "white"
      }}>
        <h1> Snacks Forevers</h1>
        <p>{session.user.email}</p>

        <button onClick={logout}>Cerrar sesión</button>

        <hr />

        <h3>Agregar producto</h3>

        <input
          placeholder="Nombre"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
        />

        <input
          placeholder="Precio"
          value={precio}
          onChange={(e) => setPrecio(e.target.value)}
        />

        <input
          placeholder="Stock"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
        />

        <button onClick={agregarProducto}>
          Guardar
        </button>

        <hr />

        <h3>Inventario</h3>

        {productos.length === 0 ? (
          <p>No hay productos o la tabla no existe </p>
        ) : (
          productos.map((p) => (
            <div key={p.id}>
              {p.nombre} - ${p.precio} - Stock: {p.stock}

              <button onClick={() => venderProducto(p)}>
                Vender 
              </button>
            </div>
          ))
        )}
      </div>
    )
  }

  // 🔓 LOGIN
  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      height: "100vh",
      background: "#0f172a",
      color: "white"
    }}>
      <h2>Login 🔐</h2>

      <input placeholder="Correo"
        onChange={(e) => setEmail(e.target.value)} />

      <input placeholder="Contraseña"
        type="password"
        onChange={(e) => setPassword(e.target.value)} />

      <button onClick={login}>Login</button>
      <button onClick={register}>Registrarse</button>
    </div>
  )
}

export default App