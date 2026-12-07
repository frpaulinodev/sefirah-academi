// Taxonomía curricular: 6 áreas y las materias semilla de la Fase 1.
// Cada tema trae su corte por defecto; la estudiante puede reasignarlo por materia.
import type { Area, Materia } from '../models.js';

export const AREAS: Area[] = [
  { id: 'cuantitativo', nombre: 'Cuantitativo', descripcion: 'Cálculo aplicado, optimización, Lagrange, álgebra lineal' },
  { id: 'micro', nombre: 'Microeconomía', descripcion: 'Mercados, consumidor, firma, estructuras de mercado, bienestar' },
  { id: 'macro', nombre: 'Macroeconomía', descripcion: 'Cuentas nacionales, IS-LM, Mundell-Fleming, OA-DA, crecimiento' },
  { id: 'econometria', nombre: 'Econometría', descripcion: 'Probabilidad, MCO, supuestos, panel y series de tiempo' },
  { id: 'contexto', nombre: 'Contexto e Historia', descripcion: 'Economía colombiana, pensamiento e historia económica' },
  { id: 'integracion', nombre: 'Integración', descripcion: 'Economía internacional, pública y base para investigar' },
];

export const MATERIAS: Materia[] = [
  {
    id: 'mate', nombre: 'Matemáticas para Economía', area: 'cuantitativo',
    temas: [
      { id: 'derivadas', nombre: 'Límites y derivadas', corte: 1 },
      { id: 'parciales', nombre: 'Derivadas parciales y elasticidades', corte: 1 },
      { id: 'optimizacion', nombre: 'Optimización y Lagrange', corte: 2 },
      { id: 'algebra', nombre: 'Álgebra lineal', corte: 2 },
    ],
  },
  {
    id: 'micro', nombre: 'Microeconomía', area: 'micro',
    temas: [
      { id: 'mercado', nombre: 'Oferta, demanda, elasticidades e impuestos', corte: 1 },
      { id: 'consumidor', nombre: 'Teoría del consumidor', corte: 1, subtemas: ['preferencias', 'elección óptima', 'efectos ingreso y sustitución'] },
      { id: 'firma', nombre: 'Firma y estructuras de mercado', corte: 2 },
      { id: 'bienestar', nombre: 'Fallos de mercado y bienestar', corte: 2 },
    ],
  },
  {
    id: 'macro', nombre: 'Macroeconomía', area: 'macro',
    temas: [
      { id: 'cuentas', nombre: 'Contabilidad nacional', corte: 1 },
      { id: 'islm', nombre: 'Renta-gasto e IS-LM', corte: 1 },
      { id: 'abierta', nombre: 'Economía abierta y Mundell-Fleming', corte: 2 },
      { id: 'oada', nombre: 'OA-DA, Phillips y crecimiento', corte: 2 },
    ],
  },
  {
    id: 'econo', nombre: 'Econometría', area: 'econometria',
    temas: [
      { id: 'prob', nombre: 'Probabilidad e inferencia', corte: 1 },
      { id: 'mco', nombre: 'Regresión MCO', corte: 1 },
      { id: 'problemas', nombre: 'Violaciones de supuestos', corte: 2, subtemas: ['heterocedasticidad', 'autocorrelación', 'multicolinealidad', 'endogeneidad'] },
      { id: 'panel', nombre: 'Panel y series de tiempo', corte: 2 },
    ],
  },
  {
    id: 'colombia', nombre: 'Economía colombiana e historia', area: 'contexto',
    temas: [
      { id: 'banrep', nombre: 'Banco de la República y política monetaria', corte: 1 },
      { id: 'fiscal', nombre: 'Política fiscal, sector externo y empleo', corte: 1 },
      { id: 'pensamiento', nombre: 'Historia del pensamiento económico', corte: 2 },
      { id: 'historia', nombre: 'Historia económica de Colombia', corte: 2 },
    ],
  },
  {
    id: 'internacional', nombre: 'Economía internacional y pública', area: 'integracion',
    temas: [
      { id: 'comercio', nombre: 'Comercio internacional', corte: 1 },
      { id: 'publica', nombre: 'Economía pública', corte: 1 },
      { id: 'investigacion', nombre: 'Base para investigar', corte: 2 },
    ],
  },
];
