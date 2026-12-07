import { useEffect, useState } from 'react'
import PageHeader from '../../../shared/ui/PageHeader'
import PanelHead from '../../../shared/ui/PanelHead'
import { fmtDate } from '../../../shared/utils/format'
import { adminApi } from '../adminApi'

const toPercent = (ratio) => String(Math.round(ratio * 100))

export default function AdminSettingsPage({ notify, onError }) {
  const [settings, setSettings] = useState(null)
  const [percent, setPercent] = useState('')
  const [busy, setBusy] = useState(false)

  const apply = (s) => {
    setSettings(s)
    setPercent(toPercent(s.pass_ratio))
  }

  useEffect(() => {
    adminApi.getSettings().then(apply).catch(onError)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const save = async (ratio) => {
    setBusy(true)
    try {
      apply(await adminApi.updateSettings({ pass_ratio: ratio }))
      notify('Configuración guardada')
    } catch (e) {
      notify(e.message)
    } finally {
      setBusy(false)
    }
  }

  const submit = () => {
    const n = Number(percent)
    if (!Number.isFinite(n) || n < 1 || n > 100) {
      notify('Escribe un porcentaje entre 1 y 100')
      return
    }
    save(n / 100)
  }

  return (
    <>
      <PageHeader title="Configuración general" subtitle="Reglas de la plataforma que aplican a todos los grupos." />
      <section className="panel settings">
        <PanelHead title="Criterio de aprobación" subtitle="Cuándo un intento se considera exitoso" />
        {!settings ? (
          <div className="empty">Cargando configuración…</div>
        ) : (
          <>
            <label className="setting-field">
              <span>Porcentaje mínimo del puntaje máximo para aprobar</span>
              <span className="setting-input">
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={percent}
                  onChange={(e) => setPercent(e.target.value)}
                  aria-label="Porcentaje para aprobar"
                />
                %
              </span>
            </label>
            <p className="helper-note">
              Aplica a los intentos que se envíen desde ahora; los ya enviados conservan su resultado. Valor por defecto
              del servidor: {toPercent(settings.default_pass_ratio)} %. Última modificación:{' '}
              {settings.updated_at ? fmtDate(settings.updated_at) : 'sin cambios'}.
            </p>
            <div className="setting-actions">
              <button className="outline-btn" disabled={busy} onClick={() => save(settings.default_pass_ratio)}>
                Restablecer valor por defecto
              </button>
              <button className="primary-btn" disabled={busy} onClick={submit}>
                {busy ? 'Guardando…' : 'Guardar cambios'}
              </button>
            </div>
          </>
        )}
      </section>
    </>
  )
}
