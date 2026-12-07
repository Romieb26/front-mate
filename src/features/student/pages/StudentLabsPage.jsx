import PracticeBar from '../../practice-session/PracticeBar'
import { useFreeLabSession } from '../../practice-session/useFreeLabSession'
import LabCatalog from '../../labs/LabCatalog'
import { LAB_BY_KEY } from '../../labs/registry'

/**
 * Laboratorios: catálogo, o el laboratorio abierto.
 * - Con una práctica en curso muestra la barra del reto y el laboratorio guarda su respuesta
 *   y registra eventos asociados al intento.
 * - Sin práctica (exploración libre) también registra la sesión y las operaciones, sin intento.
 */
export default function StudentLabsPage({ activeLab, setActiveLab, practice }) {
  const { session, labSession } = practice
  const lab = LAB_BY_KEY[activeLab]
  const freeSession = useFreeLabSession(!session && lab ? activeLab : '')
  const back = () => (session ? practice.leave() : setActiveLab(''))

  return (
    <>
      {session && (
        <PracticeBar session={session} onVerify={practice.verify} onSubmit={practice.submit} onLeave={practice.leave} />
      )}
      {lab ? (
        <lab.Component session={labSession || freeSession} onBack={back} />
      ) : (
        <LabCatalog onEnter={setActiveLab} />
      )}
    </>
  )
}
