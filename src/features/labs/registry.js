// Catálogo de laboratorios: único lugar donde se registra uno nuevo.
// `key` coincide con `lab_key` de la API; el título sale de config/constants.js.
import {
  BookOpen,
  Target,
  ChartNoAxesCombined,
  TrendingUp,
  Users,
  GitBranch,
  Calculator,
  Repeat2,
  Binary,
} from 'lucide-react'
import { LAB_LABEL } from '../../config/constants'
import LogicLab from './logic/LogicLab'
import SetLab from './sets/SetLab'
import RelationsLab from './relations/RelationsLab'
import FunctionsLab from './functions/FunctionsLab'
import GraphLab from './graphs/GraphLab'
import TreeLab from './trees/TreeLab'
import CountLab from './counting/CountLab'
import RecurrenceLab from './recurrences/RecurrenceLab'
import BooleanLab from './boolean/BooleanLab'
import './labs.css'

const DEFINITIONS = [
  {
    key: 'logica',
    icon: BookOpen,
    Component: LogicLab,
    description: 'Construye expresiones, consulta tablas de verdad y verifica equivalencias.',
  },
  {
    key: 'conjuntos',
    icon: Target,
    Component: SetLab,
    description: 'Realiza uniones, intersecciones, diferencias y productos cartesianos.',
  },
  {
    key: 'relaciones',
    icon: ChartNoAxesCombined,
    Component: RelationsLab,
    description: 'Analiza propiedades, equivalencias y relaciones de orden.',
  },
  {
    key: 'funciones',
    icon: TrendingUp,
    Component: FunctionsLab,
    description: 'Trabaja con dominio, codominio, imagen y composición.',
  },
  {
    key: 'grafos',
    icon: Users,
    Component: GraphLab,
    description: 'Representa grafos dirigidos, no dirigidos, recorridos y caminos.',
  },
  {
    key: 'arboles',
    icon: GitBranch,
    Component: TreeLab,
    description: 'Practica árboles binarios, recorridos, búsquedas y balanceo.',
  },
  {
    key: 'conteo',
    icon: Calculator,
    Component: CountLab,
    description: 'Resuelve ejercicios de permutaciones y combinaciones.',
  },
  {
    key: 'recurrencias',
    icon: Repeat2,
    Component: RecurrenceLab,
    description: 'Representa y analiza relaciones de recurrencia.',
  },
  {
    key: 'booleana',
    icon: Binary,
    Component: BooleanLab,
    description: 'Simplifica expresiones y construye tablas y circuitos lógicos.',
  },
]

export const LABS = DEFINITIONS.map((lab) => ({ ...lab, title: LAB_LABEL[lab.key] }))
export const LAB_BY_KEY = Object.fromEntries(LABS.map((lab) => [lab.key, lab]))
