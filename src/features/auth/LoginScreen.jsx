import { useState } from 'react'
import { CircleAlert, KeyRound, Lock, Mail, ShieldCheck } from 'lucide-react'
import { api } from '../../shared/api/client'
import './login.css'

export default function LoginScreen({ onLogin }) {
  const [identifier, setIdentifier] = useState(''),
    [password, setPassword] = useState(''),
    [error, setError] = useState(''),
    [show, setShow] = useState(false),
    [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (!identifier.trim() || !password) {
      setError('Completa el correo y la contraseña.')
      return
    }
    setBusy(true)
    try {
      const u = await api.login(identifier.trim().toLowerCase(), password)
      onLogin(u)
    } catch (err) {
      setError(err.status === 401 ? 'Correo o contraseña incorrectos, o cuenta inactiva.' : err.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="login-screen">
      <div className="login-card">
        <div className="login-brand">
          <div className="brand-mark">L</div>
          <div>
            <b>LIMD</b>
            <small>LABORATORIO INTERACTIVO DE MATEMÁTICAS DISCRETAS</small>
          </div>
        </div>
        <div className="login-icon">
          <ShieldCheck size={25} />
        </div>
        <h1>Bienvenido a LIMD</h1>
        <p className="login-subtitle">Inicia sesión para acceder a tu espacio de trabajo.</p>
        <form onSubmit={submit}>
          <label>
            Correo
            <div className="login-input">
              <Mail size={17} />
              <input
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="usuario@limd.edu.mx"
                autoComplete="username"
              />
            </div>
          </label>
          <label>
            Contraseña
            <div className="login-input">
              <Lock size={17} />
              <input
                type={show ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ingresa tu contraseña"
                autoComplete="current-password"
              />
              <button type="button" onClick={() => setShow(!show)}>
                {show ? 'Ocultar' : 'Ver'}
              </button>
            </div>
          </label>
          {error && (
            <div className="login-error">
              <CircleAlert size={16} />
              {error}
            </div>
          )}
          <button className="primary-btn login-submit" type="submit" disabled={busy}>
            Iniciar sesión <KeyRound size={16} />
          </button>
        </form>
        <p className="login-foot">Acceso académico · Plataforma LIMD</p>
      </div>
    </div>
  )
}
