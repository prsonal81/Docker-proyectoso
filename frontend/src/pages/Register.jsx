import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    username: '', email: '', first_name: '', last_name: '', matricula: '', password: '',
  })
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  function change(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function submit(event) {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      const result = await register(form)
      setMessage(result.message)
      setTimeout(() => navigate('/login'), 900)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth-page">
      <form className="panel" onSubmit={submit}>
        <p className="eyebrow">TIENDA ONLINE</p>
        <h1>Crear cuenta</h1>
        <label>Nombre de usuario</label><input name="username" value={form.username} onChange={change} required />
        <label>Correo electrónico</label><input type="email" name="email" value={form.email} onChange={change} required />
        <label>Nombre</label><input name="first_name" value={form.first_name} onChange={change} />
        <label>Apellidos</label><input name="last_name" value={form.last_name} onChange={change} />
        <label>Matrícula</label><input name="matricula" value={form.matricula} onChange={change} />
        <label>Contraseña (mínimo 8 caracteres)</label><input type="password" name="password" minLength="8" value={form.password} onChange={change} required />
        {error && <p className="error">{error}</p>}
        {message && <p className="success">{message}</p>}
        <button disabled={busy}>{busy ? 'Registrando...' : 'Registrarme'}</button>
        <p className="muted">¿Ya tienes cuenta? <Link to="/login">Iniciar sesión</Link></p>
      </form>
    </main>
  )
}
