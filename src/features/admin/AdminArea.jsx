import { useState } from 'react'
import './admin.css'
import { useAdminData } from './useAdminData'
import AcademicAdmin from '../academic/AcademicAdmin'
import PeriodMetricsPage from '../period-metrics/PeriodMetricsPage'
import AccountFormModal from './components/AccountFormModal'
import AccountEditModal from './components/AccountEditModal'
import PasswordResetModal from './components/PasswordResetModal'
import AdminSummaryPage from './pages/AdminSummaryPage'
import AccountsPage from './pages/AccountsPage'
import DirectoryPage from './pages/DirectoryPage'
import AdminSettingsPage from './pages/AdminSettingsPage'

/** Espacio del administrador: elige la página según la opción del menú (`page`). */
export default function AdminArea({ user, page, setPage, notify, onError }) {
  const data = useAdminData({ notify, onError })
  const [modal, setModal] = useState(null) // { type: 'create' | 'edit' | 'password', account? }
  const closeModal = () => setModal(null)

  return (
    <>
      {page === 'Resumen' && <AdminSummaryPage accounts={data.accounts} catalog={data.catalog} setPage={setPage} />}
      {page === 'Gestión de cuentas' && (
        <AccountsPage
          accounts={data.accounts}
          currentUserId={user.id}
          onCreate={() => setModal({ type: 'create' })}
          onEdit={(account) => setModal({ type: 'edit', account })}
          onResetPassword={(account) => setModal({ type: 'password', account })}
          onDeactivate={data.removeAccount}
          onReactivate={data.reactivateAccount}
        />
      )}
      {page === 'Docentes y estudiantes' && (
        <DirectoryPage accounts={data.accounts} catalog={data.catalog} groupsByUser={data.groupsByUser} />
      )}
      {page === 'Asignaturas, periodos y grupos' && <AcademicAdmin notify={notify} onChanged={data.reload} />}
      {page === 'Métricas por periodo' && <PeriodMetricsPage onError={onError} />}
      {page === 'Configuración general' && <AdminSettingsPage notify={notify} onError={onError} />}

      {modal?.type === 'create' && <AccountFormModal onSubmit={data.saveAccount} onClose={closeModal} />}
      {modal?.type === 'edit' && (
        <AccountEditModal
          account={modal.account}
          isSelf={modal.account.id === user.id}
          onSubmit={data.updateAccount}
          onClose={closeModal}
        />
      )}
      {modal?.type === 'password' && (
        <PasswordResetModal account={modal.account} onSubmit={data.resetPassword} onClose={closeModal} />
      )}
    </>
  )
}
