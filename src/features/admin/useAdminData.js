import { useCallback, useEffect, useState } from 'react'
import { ROLE_KEY, ROLE_LABEL } from '../../config/constants'
import { academicApi } from '../academic/academicApi'
import { adminApi } from './adminApi'
import { buildGroupsByUser, byteLength, PASSWORD_MAX_BYTES } from './adminModel'

const EMAIL = /^\S+@\S+\.\S+$/

/** Cuentas y catálogo académico para el administrador: alta, edición, contraseña, baja y reactivación. */
export function useAdminData({ notify, onError }) {
  const [accounts, setAccounts] = useState([])
  const [catalog, setCatalog] = useState({ subjects: [], periods: [], groups: [] })
  const [groupsByUser, setGroupsByUser] = useState({})

  const reload = useCallback(async () => {
    const [users, subjects, periods, groups] = await Promise.all([
      adminApi.listUsers(),
      academicApi.listSubjects(),
      academicApi.listPeriods(),
      academicApi.listGroups(),
    ])
    const enrollments = await Promise.all(groups.map((g) => academicApi.listGroupStudents(g.id)))
    setAccounts(
      users.map((u) => ({
        id: u.id,
        name: u.full_name,
        email: u.email,
        role: ROLE_LABEL[u.role],
        active: u.is_active,
        status: u.is_active ? 'Activo' : 'Inactivo',
      })),
    )
    setCatalog({ subjects, periods, groups })
    setGroupsByUser(buildGroupsByUser(groups, enrollments))
  }, [])

  useEffect(() => {
    reload().catch(onError)
  }, [reload]) // eslint-disable-line react-hooks/exhaustive-deps

  /** Ejecuta una operación del administrador: avisa el resultado, recarga y devuelve true/false. */
  const run = async (action, doneMessage) => {
    try {
      await action()
      notify(doneMessage)
      await reload()
      return true
    } catch (e) {
      notify(e.message)
      return false
    }
  }

  const saveAccount = async (v) => {
    if (!v.name.trim() || !EMAIL.test(v.email) || v.password.length < 8) {
      notify('Completa nombre, correo válido y contraseña (mínimo 8 caracteres)')
      return false
    }
    return run(
      () =>
        adminApi.createUser({
          email: v.email.trim(),
          full_name: v.name.trim(),
          password: v.password,
          role: ROLE_KEY[v.role],
        }),
      'Cuenta creada',
    )
  }

  const updateAccount = async (id, v) => {
    if (v.name.trim().length < 2) {
      notify('Escribe el nombre completo (mínimo 2 caracteres)')
      return false
    }
    return run(
      () =>
        adminApi.updateUser(id, { full_name: v.name.trim(), role: ROLE_KEY[v.role], is_active: v.status === 'Activo' }),
      'Cuenta actualizada',
    )
  }

  const resetPassword = async (id, v) => {
    if (v.password.length < 8) {
      notify('La contraseña debe tener al menos 8 caracteres')
      return false
    }
    if (byteLength(v.password) > PASSWORD_MAX_BYTES) {
      notify(`La contraseña no puede exceder ${PASSWORD_MAX_BYTES} bytes`)
      return false
    }
    if (v.password !== v.confirm) {
      notify('Las contraseñas no coinciden')
      return false
    }
    return run(() => adminApi.updateUser(id, { password: v.password }), 'Contraseña actualizada')
  }

  const removeAccount = (account) => run(() => adminApi.deactivateUser(account.id), 'Cuenta dada de baja')
  const reactivateAccount = (account) =>
    run(() => adminApi.updateUser(account.id, { is_active: true }), 'Cuenta reactivada')

  return {
    accounts,
    catalog,
    groupsByUser,
    reload,
    saveAccount,
    updateAccount,
    resetPassword,
    removeAccount,
    reactivateAccount,
  }
}
