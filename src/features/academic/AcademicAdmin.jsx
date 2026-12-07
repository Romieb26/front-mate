import { useState } from 'react'
import { Plus } from 'lucide-react'
import './academic.css'
import { useAcademic } from './useAcademic'
import SubjectsTab from './components/SubjectsTab'
import PeriodsTab from './components/PeriodsTab'
import GroupsTab from './components/GroupsTab'
import SubjectFormModal from './components/SubjectFormModal'
import PeriodFormModal from './components/PeriodFormModal'
import GroupFormModal from './components/GroupFormModal'
import EnrollModal from './components/EnrollModal'

const TABS = [
  { key: 'subjects', label: 'Asignaturas', kind: 'subject', newLabel: 'Nueva asignatura' },
  { key: 'periods', label: 'Periodos', kind: 'period', newLabel: 'Nuevo periodo' },
  { key: 'groups', label: 'Grupos', kind: 'group', newLabel: 'Nuevo grupo' },
]

/** Página de administración: asignaturas, periodos y grupos. Único punto de entrada del módulo. */
export default function AcademicAdmin({ notify, onChanged }) {
  const ac = useAcademic({ notify, onChanged })
  const [tab, setTab] = useState('subjects')
  const [dialog, setDialog] = useState(null) // { kind, item? }
  const [enrollGroup, setEnrollGroup] = useState(null)

  const current = TABS.find((t) => t.key === tab)
  const open = (kind, item) => setDialog({ kind, item })
  const close = () => setDialog(null)
  const remove = (resource, item) => {
    if (window.confirm(`¿Dar de baja "${item.name}"?`)) ac.actions.deactivate(resource, item)
  }

  return (
    <>
      <div className="welcome-row">
        <div>
          <h2>Organización académica</h2>
          <p>Crea y administra asignaturas, periodos escolares y grupos, asigna docentes e inscribe estudiantes.</p>
        </div>
        <button className="primary-btn" onClick={() => open(current.kind)}><Plus size={16} /> {current.newLabel}</button>
      </div>

      <section className="panel">
        <div className="admin-tabs">
          {TABS.map((t) => <button key={t.key} className={tab === t.key ? 'selected' : ''} onClick={() => setTab(t.key)}>{t.label}</button>)}
        </div>

        {ac.loading ? <div className="empty">Cargando…</div> : (
          <>
            {tab === 'subjects' && <SubjectsTab subjects={ac.subjects} onEdit={(s) => open('subject', s)} onRemove={(s) => remove('subjects', s)} />}
            {tab === 'periods' && <PeriodsTab periods={ac.periods} onEdit={(p) => open('period', p)} onRemove={(p) => remove('periods', p)} />}
            {tab === 'groups' && (
              <GroupsTab
                groups={ac.groups} subjects={ac.subjects} periods={ac.periods} teachers={ac.teachers}
                subjectById={ac.subjectById} periodById={ac.periodById}
                onEdit={(g) => open('group', g)} onRemove={(g) => remove('groups', g)}
                onChangeTeacher={ac.actions.changeTeacher} onEnroll={setEnrollGroup}
              />
            )}
          </>
        )}
        <p className="helper-note">Los datos se guardan en el servidor. Dar de baja es una baja lógica: no borra el historial.</p>
      </section>

      {dialog?.kind === 'subject' && <SubjectFormModal item={dialog.item} onSubmit={ac.actions.saveSubject} onClose={close} />}
      {dialog?.kind === 'period' && <PeriodFormModal item={dialog.item} onSubmit={ac.actions.savePeriod} onClose={close} />}
      {dialog?.kind === 'group' && (
        <GroupFormModal item={dialog.item} subjects={ac.subjects} periods={ac.periods} teachers={ac.teachers} onSubmit={ac.actions.saveGroup} onClose={close} />
      )}
      {enrollGroup && (
        <EnrollModal group={enrollGroup} students={ac.students} loadEnrolledIds={ac.actions.loadEnrolledIds} onSave={ac.actions.saveEnrollment} onClose={() => setEnrollGroup(null)} />
      )}
    </>
  )
}
