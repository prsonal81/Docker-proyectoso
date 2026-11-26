import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Dashboard() {
  const { user, token, logout } = useAuth()
  const navigate = useNavigate()
  const [quote, setQuote] = useState(null)
  const [quoteError, setQuoteError] = useState('')
  const [country, setCountry] = useState(null)
  const [countryError, setCountryError] = useState('')
  const [code, setCode] = useState('MX')

  useEffect(() => {
    fetch('https://dummyjson.com/quotes/random')
      .then(response => {
        if (!response.ok) throw new Error('No se pudo consultar la API')
        return response.json()
      })
      .then(setQuote)
      .catch(error => setQuoteError(error.message))
  }, [])

  async function consultSoap(event) {
    event.preventDefault()
    setCountryError('')
    setCountry(null)
    try {
      const response = await fetch(`/api/soap/country/${code}/`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Error SOAP')
      setCountry(data)
    } catch (error) {
      setCountryError(error.message)
    }
  }

  function exit() {
    logout()
    navigate('/login')
  }

  return (
    <main className="dashboard">
      <header className="topbar">
        <div><p className="eyebrow">TIENDA ONLINE</p><h1>Dashboard</h1></div>
        <button className="secondary" onClick={exit}>Cerrar sesión</button>
      </header>

      <section className="panel">
        <p className="eyebrow">SESIÓN PROTEGIDA</p>
        <h2>Bienvenido, {user?.first_name || user?.username || 'usuario'}</h2>
        <p><b>Correo:</b> {user?.email}</p>
        <p><b>Usuario:</b> {user?.username}</p>
        <p><b>Matrícula:</b> {user?.matricula || 'No registrada'}</p>
        <p className="muted">Estos datos se obtienen del endpoint protegido /api/auth/me/.</p>
      </section>

      <section className="panel">
        <p className="eyebrow">API DE TERCEROS</p>
        <h2>Frase del día</h2>
        {quote ? <blockquote>“{quote.quote}”<footer>— {quote.author}</footer></blockquote> : <p>{quoteError || 'Cargando frase...'}</p>}
        <button className="secondary" onClick={() => {
          setQuote(null); setQuoteError('')
          fetch('https://dummyjson.com/quotes/random').then(r => r.json()).then(setQuote).catch(e => setQuoteError(e.message))
        }}>Nueva frase</button>
      </section>

      <section className="panel">
        <p className="eyebrow">WEB SERVICE SOAP</p>
        <h2>Consultar país</h2>
        <form className="inline-form" onSubmit={consultSoap}>
          <label htmlFor="country-code">Código ISO de dos letras</label>
          <input id="country-code" value={code} maxLength="2" onChange={e => setCode(e.target.value.toUpperCase())} required />
          <button>Consultar SOAP</button>
        </form>
        {country && <div className="result">
          <p><b>País:</b> {country.nombre}</p>
          <p><b>Capital:</b> {country.capital || 'No disponible'}</p>
          <p><b>Moneda:</b> {country.moneda || 'No disponible'}</p>
          <p><b>Código telefónico:</b> {country.telefono || 'No disponible'}</p>
        </div>}
        {countryError && <p className="error">{countryError}</p>}
      </section>
    </main>
  )
}
