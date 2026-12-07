import { Eye } from 'lucide-react'
import PageHeader from '../../shared/ui/PageHeader'
import { LABS } from './registry'

/** Cuadrícula con los laboratorios disponibles. onEnter(labKey) abre uno. */
export default function LabCatalog({ onEnter }) {
  return (
    <>
      <PageHeader
        title="Laboratorios interactivos"
        subtitle="Practica los temas de Matemáticas Discretas mediante ejercicios interactivos."
      />
      <div className="practice-grid">
        {LABS.map(({ key, title, description, icon: Icon }) => (
          <div className="practice-card lab-card" key={key}>
            <div className="lab-symbol">
              <Icon size={22} />
            </div>
            <h3>{title}</h3>
            <p>{description}</p>
            <button className="primary-btn" onClick={() => onEnter(key)}>
              Entrar al laboratorio <Eye size={14} />
            </button>
          </div>
        ))}
      </div>
    </>
  )
}
