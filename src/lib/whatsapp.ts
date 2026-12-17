// Recordatorio mensual por WhatsApp: se abre WhatsApp con el mensaje ya escrito
// (enlace wa.me), sin API ni coste. Solo hay que pulsar enviar.

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']

// El mensaje a los alumnos va en catalán.
const MESOS = ['gener', 'febrer', 'març', 'abril', 'maig', 'juny', 'juliol', 'agost', 'setembre', 'octubre', 'novembre', 'desembre']
const DIES = ['diumenge', 'dilluns', 'dimarts', 'dimecres', 'dijous', 'divendres', 'dissabte']

// Tarifas: lo pagado al mes → sesiones incluidas.
// 40 € = 2 días/semana con las tarifas de 2027.
const SESIONES_POR_TARIFA: Record<number, number> = { 25: 4, 40: 8, 45: 8 }

export type SesionRecordatorio = {
  fecha: string // YYYY-MM-DD
  hora: string | null
}

export type PagoRecordatorio = {
  monto: number
  pagado: boolean
}

export function nombreMes(mes: string) {
  const [y, m] = mes.split('-')
  return `${MESES[Number(m) - 1]} ${y}`
}

// "d'octubre de 2026", "de gener de 2026"
function mesCatala(mes: string) {
  const [y, m] = mes.split('-')
  const nom = MESOS[Number(m) - 1]
  return `${/^[aeiou]/.test(nom) ? "d'" : 'de '}${nom} de ${y}`
}

function euros(n: number) {
  return n.toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + ' €'
}

function lineaSesion(s: SesionRecordatorio) {
  const [y, m, d] = s.fecha.split('-').map(Number)
  const dia = DIES[new Date(y, m - 1, d).getDay()]
  const hora = s.hora ? `, ${s.hora.slice(0, 5)}` : ''
  return `• ${dia} ${d}${hora}`
}

function sessions(n: number) {
  return `${n} ${n === 1 ? 'sessió' : 'sessions'}`
}

export function mensajeRecordatorio(
  nombre: string,
  mes: string,
  pagos: PagoRecordatorio[],
  sesiones: SesionRecordatorio[]
) {
  const pagado = pagos.filter(p => p.pagado).reduce((t, p) => t + Number(p.monto || 0), 0)
  const pendiente = pagos.filter(p => !p.pagado).reduce((t, p) => t + Number(p.monto || 0), 0)
  const incluidas = SESIONES_POR_TARIFA[pagado]

  const lineas = [`Hola ${nombre.split(' ')[0]}! 👋`, `Et passo el teu resum ${mesCatala(mes)} a Vida Activa:`, '']

  if (pagado > 0) {
    lineas.push(`💶 Has pagat: ${euros(pagado)}` + (incluidas ? ` (${sessions(incluidas)} al mes)` : ''))
  } else {
    lineas.push("💶 Encara no tenim cap pagament registrat d'aquest mes.")
  }
  if (pendiente > 0) lineas.push(`⏳ Pendent de pagar: ${euros(pendiente)}`)
  lineas.push('')

  if (sesiones.length > 0) {
    lineas.push(`📅 Les teves sessions reservades (${sesiones.length}${incluidas ? ` de ${incluidas}` : ''}):`)
    const ordenadas = [...sesiones].sort((a, b) => (a.fecha + (a.hora || '')).localeCompare(b.fecha + (b.hora || '')))
    ordenadas.forEach(s => lineas.push(lineaSesion(s)))
  } else {
    lineas.push('📅 Encara no tens cap sessió reservada aquest mes.')
  }
  if (incluidas && sesiones.length < incluidas) {
    lineas.push('', `Et ${incluidas - sesiones.length === 1 ? 'queda' : 'queden'} ${sessions(incluidas - sesiones.length)} per reservar.`)
  }

  lineas.push('', 'Ens veiem! 💪')
  return lineas.join('\n')
}

// Deja el teléfono como lo pide wa.me: solo dígitos y con prefijo de país.
// Los números españoles de 9 cifras se completan con el 34.
export function telefonoWhatsapp(telefono: string | null | undefined): string | null {
  if (!telefono) return null
  let num = telefono.replace(/[^\d+]/g, '')
  if (num.startsWith('+')) num = num.slice(1)
  else if (num.startsWith('00')) num = num.slice(2)
  else if (num.length === 9) num = '34' + num
  num = num.replace(/\D/g, '')
  return num.length >= 8 ? num : null
}

// Sin teléfono válido, wa.me abre WhatsApp para elegir el contacto a mano.
export function enlaceWhatsapp(telefono: string | null | undefined, texto: string) {
  const num = telefonoWhatsapp(telefono)
  return `https://wa.me/${num ?? ''}?text=${encodeURIComponent(texto)}`
}

// Recordatorio del seguro anual de la asociación (en catalán, como el resto).
export function mensajeSeguro(nombre: string, anio: string, importe?: number) {
  const lineas = [
    `Hola ${nombre.split(' ')[0]}! 👋`,
    `Et recordem que encara no tenim registrat el pagament de l'assegurança de l'associació Vida Activa per al ${anio}` +
      (importe ? ` (${euros(importe)}).` : '.'),
    '',
    'Quan puguis, fes-nos-el arribar. Moltes gràcies! 💪',
  ]
  return lineas.join('\n')
}

// Resumen que se manda al socio justo después de registrar su pago:
// qué ha pagado y, si es una cuota o clase suelta, las sesiones del mes.
const CONCEPTO_CATALA: Record<string, string> = {
  Mensualidad: 'Mensualitat',
  Seguro: "Assegurança de l'associació",
  Ropa: 'Roba',
  'Clase suelta': 'Classe solta',
}

const PERIODE_ASSEGURANCA: Record<string, string> = {
  anual: 'anual',
  S1: '1r semestre',
  S2: '2n semestre',
}

export type PagoResumen = {
  concepto: string
  monto: number
  mes: string // YYYY-MM (cuotas) o año (seguro)
  periodoSeguro?: 'anual' | 'S1' | 'S2'
}

export function mensajePago(
  nombre: string,
  pago: PagoResumen,
  // Lo del mes del pago (solo para Mensualidad y Clase suelta).
  mesAlumno?: { pagos: { concepto: string; monto: number; pagado: boolean }[]; sesiones: SesionRecordatorio[] }
) {
  const lineas = [`Hola ${nombre.split(' ')[0]}! 👋`, 'Hem registrat el teu pagament a Vida Activa. Moltes gràcies! 🙌', '']
  const concepto = CONCEPTO_CATALA[pago.concepto] || pago.concepto

  if (pago.concepto === 'Seguro') {
    const periode = PERIODE_ASSEGURANCA[pago.periodoSeguro || 'anual']
    lineas.push(`🛡️ ${concepto} ${pago.mes.slice(0, 4)} (${periode}): ${euros(pago.monto)}`)
  } else {
    lineas.push(`💶 ${concepto} ${mesCatala(pago.mes)}: ${euros(pago.monto)}`)
  }

  if (mesAlumno && (pago.concepto === 'Mensualidad' || pago.concepto === 'Clase suelta')) {
    const cobrados = mesAlumno.pagos.filter(p => p.pagado)
    const cuota = cobrados.filter(p => p.concepto === 'Mensualidad').reduce((t, p) => t + Number(p.monto || 0), 0)
    const sueltas = cobrados.filter(p => p.concepto === 'Clase suelta').length
    const porCuota = cuota > 0 ? SESIONES_POR_TARIFA[cuota] : 0
    // Si la cuota no es de una tarifa conocida, no sabemos cuántas incluye.
    const incluidas = porCuota === undefined ? undefined : porCuota + sueltas
    const total = mesAlumno.pagos.filter(p => p.pagado).reduce((t, p) => t + Number(p.monto || 0), 0)
    const reservadas = mesAlumno.sesiones

    lineas.push('')
    if (total !== Number(pago.monto)) lineas.push(`Total pagat ${mesCatala(pago.mes)}: ${euros(total)}`)
    if (incluidas) lineas.push(`🎟️ Tens ${sessions(incluidas)} ${mesCatala(pago.mes)}.`)

    if (reservadas.length > 0) {
      lineas.push(`📅 Ja n'has reservat ${reservadas.length}:`)
      const ordenadas = [...reservadas].sort((a, b) => (a.fecha + (a.hora || '')).localeCompare(b.fecha + (b.hora || '')))
      ordenadas.forEach(s => lineas.push(lineaSesion(s)))
    } else {
      lineas.push('📅 Encara no has reservat cap sessió aquest mes.')
    }
    if (incluidas && reservadas.length < incluidas) {
      const queden = incluidas - reservadas.length
      lineas.push('', `Et ${queden === 1 ? 'queda' : 'queden'} ${sessions(queden)} per reservar.`)
    }
  }

  lineas.push('', 'Ens veiem! 💪')
  return lineas.join('\n')
}
