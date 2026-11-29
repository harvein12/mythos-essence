import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  Menu,
  Search,
  ShoppingBag,
  X,
  Plus,
  Minus,
  Trash2,
  Sparkles,
  ChevronDown,
  Send,
  Lock,
  Unlock,
  SlidersHorizontal,
  Check,
  Image as ImageIcon,
  Pencil,
  ShieldCheck,
  Palette,
  DollarSign,
  Tag,
  RefreshCw,
} from 'lucide-react'
import { PERFUMES_INICIALES, type Perfume, type Presentacion } from './data/perfumes'

export interface PresentacionExtendida extends Presentacion {
  precioOferta?: number
}

export interface PerfumeExtendido extends Omit<Perfume, 'presentaciones'> {
  presentaciones: PresentacionExtendida[]
}

interface ItemBolsa {
  key: string
  perfume: PerfumeExtendido
  presentacion: PresentacionExtendida
  precioEfectivoUsd: number
  cantidad: number
}

interface TemaVisual {
  id: string
  nombre: string
  bg: string
  surface: string
  card: string
  accent: string
  accentHover: string
  text: string
  muted: string
}

const TEMAS_DISPONIBLES: TemaVisual[] = [
  {
    id: 'mystic-indigo-champagne',
    nombre: 'Índigo Místico & Champán (Principal)',
    bg: '#0A0817',
    surface: '#13102B',
    card: '#0F0C23',
    accent: '#FDE047',
    accentHover: '#FEF08A',
    text: '#F8FAFC',
    muted: '#A5B4FC',
  },
  {
    id: 'mystic-indigo-mono',
    nombre: 'Índigo Místico Monocromático',
    bg: '#0A0817',
    surface: '#120F24',
    card: '#0D0B1D',
    accent: '#A5B4FC',
    accentHover: '#C7D2FE',
    text: '#F8FAFC',
    muted: '#818CF8',
  },
  {
    id: 'amethyst-gold',
    nombre: 'Amatista Imperial & Oro Sol',
    bg: '#0D0614',
    surface: '#160C24',
    card: '#12091E',
    accent: '#FACC15',
    accentHover: '#FDE047',
    text: '#FAF5FF',
    muted: '#C4B5FD',
  },
  {
    id: 'night-grape-oldgold',
    nombre: 'Uva Borgoña & Ámbar Miel',
    bg: '#130916',
    surface: '#211026',
    card: '#1B0D20',
    accent: '#FBBF24',
    accentHover: '#FCD34D',
    text: '#F5F3FF',
    muted: '#D8B4FE',
  },
]

const WHATSAPP_NUMERO = '584142381017'
const FIREBASE_BASE_URL = 'https://perfumesvip-3a1d1-default-rtdb.firebaseio.com/mythos_essence_v3'
const DOLAR_BCV_API_URL = 'https://ve.dolarapi.com/v1/dolares/oficial'
const ADMIN_PIN = '2026'

const HERO_BG_DEFAULT = '/hero-bg.jpg'

const FAMILIAS: { nombre: Perfume['familia']; desc: string; notas: string }[] = [
  { nombre: 'Cítrica', desc: 'Frescura luminosa y limpia', notas: 'Bergamota · Mandarina · Neroli' },
  { nombre: 'Aromática', desc: 'Carácter herbal y magnético', notas: 'Lavanda · Salvia · Cardamomo' },
  { nombre: 'Amaderada', desc: 'Elegancia seca y profunda', notas: 'Sándalo · Cedro · Akigalawood' },
  { nombre: 'Dulce', desc: 'Estela cálida y envolvente', notas: 'Vainilla · Caramelo · Ámbar' },
  { nombre: 'Floral', desc: 'Sofisticación aterciopelada', notas: 'Rosa · Orquídea · Jazmín' },
]

const FAQS = [
  {
    q: '¿Qué es un decant y cómo viene presentado?',
    a: 'Un decant es una fracción extraída directamente del frasco original hacia un atomizador de vidrio de alta calidad (5 ml o 10 ml), etiquetado y sellado para conservar intacta su maceración y proyección.',
  },
  {
    q: '¿Cuántas atomizaciones rinde cada tamaño?',
    a: 'El formato de 5 ML rinde aproximadamente entre 65 y 75 atomizaciones (ideal para probar durante 2 a 3 semanas). El de 10 ML rinde entre 130 y 150 atomizaciones.',
  },
  {
    q: '¿Todos los perfumes son 100% originales?',
    a: 'Garantizado. Extraemos cada decant únicamente de botellas originales verificadas por lote de fabricación. También disponemos de frascos sellados bajo pedido.',
  },
  {
    q: '¿Cómo funcionan los envíos y entregas en Caracas y el interior?',
    a: 'Contamos con entrega personal / delivery en Caracas y envíos nacionales asegurados por ZOOM, Tealca y MRW.',
  },
]

// Función para comprimir imágenes subidas por el usuario
function archivoAImagenComprimida(file: File, maxAncho = 800, calidad = 0.78): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('No se pudo leer la imagen'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('Formato de imagen no válido'))
      img.onload = () => {
        const escala = Math.min(1, maxAncho / img.width)
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * escala)
        canvas.height = Math.round(img.height * escala)
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(String(reader.result || ''))
          return
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', calidad))
      }
      img.src = String(reader.result || '')
    }
    reader.readAsDataURL(file)
  })
}

function formatearBs(montoUsd: number, tasaBcv: number): string {
  const totalBs = montoUsd * tasaBcv
  return `Bs. ${totalBs.toLocaleString('es-VE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

function obtenerPrecioEfectivo(pr: PresentacionExtendida): number {
  if (pr.precioOferta && pr.precioOferta > 0 && pr.precioOferta < pr.precio) {
    return pr.precioOferta
  }
  return pr.precio
}

function normalizarPerfume(raw: Partial<PerfumeExtendido>, idx: number): PerfumeExtendido {
  const presentacionesSeguras: PresentacionExtendida[] =
    Array.isArray(raw.presentaciones) && raw.presentaciones.length > 0
      ? raw.presentaciones.map((pr) => ({
          ml: String(pr?.ml || '5 ML'),
          precio: Number(pr?.precio) || 5,
          precioOferta: pr?.precioOferta && Number(pr.precioOferta) > 0 ? Number(pr.precioOferta) : undefined,
          disponible: pr?.disponible ?? true,
        }))
      : [{ ml: '5 ML', precio: 5, disponible: true }]

  return {
    id: String(raw.id || `perfume-${idx}-${Date.now()}`),
    marca: String(raw.marca || 'NICHO').toUpperCase(),
    nombre: String(raw.nombre || 'Fragancia Exclusiva'),
    familia: (['Cítrica', 'Floral', 'Amaderada', 'Aromática', 'Dulce'].includes(String(raw.familia))
      ? raw.familia
      : 'Amaderada') as Perfume['familia'],
    genero: (['Hombre', 'Mujer', 'Unisex'].includes(String(raw.genero))
      ? raw.genero
      : 'Unisex') as Perfume['genero'],
    imagenUrl: String(
      raw.imagenUrl || 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=800&q=80',
    ),
    subtituloNotas: String(raw.subtituloNotas || 'Notas seleccionadas · Alta fijación'),
    descripcion: String(
      raw.descripcion || 'Fragancia original disponible en decants de 5 ML, 10 ML y presentación sellada.',
    ),
    notasSalida: Array.isArray(raw.notasSalida) && raw.notasSalida.length > 0 ? raw.notasSalida : ['Notas Frescas'],
    notasCorazon:
      Array.isArray(raw.notasCorazon) && raw.notasCorazon.length > 0 ? raw.notasCorazon : ['Acorde Aromático'],
    notasFondo: Array.isArray(raw.notasFondo) && raw.notasFondo.length > 0 ? raw.notasFondo : ['Ámbar', 'Maderas'],
    intensidad: Number(raw.intensidad) || 4,
    duracionHoras: String(raw.duracionHoras || '8-10 horas'),
    presentaciones: presentacionesSeguras,
    destacado: Boolean(raw.destacado),
  }
}

export default function App() {
  const [catalogo, setCatalogo] = useState<PerfumeExtendido[]>(PERFUMES_INICIALES)
  const [busqueda, setBusqueda] = useState('')
  const [familiaActiva, setFamiliaActiva] = useState<string>('Todas')
  const [generoActivo, setGeneroActivo] = useState<string>('Todos')

  const [tasaBcv, setTasaBcv] = useState<number>(() => {
    const guardada = localStorage.getItem('mythos_tasa_bcv')
    return guardada ? Number(guardada) || 920 : 920
  })
  const [tasaInput, setTasaInput] = useState<string>(() => localStorage.getItem('mythos_tasa_bcv') || '920')
  const [actualizandoTasa, setActualizandoTasa] = useState(false)
  const [origenTasa, setOrigenTasa] = useState<'auto' | 'manual'>('auto')

  const [temaId, setTemaId] = useState<string>(
    () => localStorage.getItem('mythos_tema_id') || 'mystic-indigo-champagne',
  )
  const tema = useMemo(
    () => TEMAS_DISPONIBLES.find((t) => t.id === temaId) || TEMAS_DISPONIBLES[0],
    [temaId],
  )

  const [heroBgUrl, setHeroBgUrl] = useState<string>(
    () => localStorage.getItem('mythos_hero_bg') || HERO_BG_DEFAULT,
  )

  const [menuAbierto, setMenuAbierto] = useState(false)
  const [bolsaAbierta, setBolsaAbierta] = useState(false)
  const [buscadorAbierto, setBuscadorAbierto] = useState(false)
  const [perfumeDetalle, setPerfumeDetalle] = useState<PerfumeExtendido | null>(null)
  const [presSeleccionada, setPresSeleccionada] = useState<PresentacionExtendida | null>(null)
  const [faqAbierto, setFaqAbierto] = useState<number | null>(0)

  const [fasePiramide, setFasePiramide] = useState<'salida' | 'corazon' | 'fondo'>('salida')

  const [bolsa, setBolsa] = useState<ItemBolsa[]>([])
  const [toast, setToast] = useState('')

  const [pinModalAbierto, setPinModalAbierto] = useState(false)
  const [pinInput, setPinInput] = useState('')
  const [pinError, setPinError] = useState('')
  const [esAdmin, setEsAdmin] = useState(false)
  const [panelAdminAbierto, setPanelAdminAbierto] = useState(false)

  const [editandoId, setEditandoId] = useState<string | null>(null)
  const [formMarca, setFormMarca] = useState('')
  const [formNombre, setFormNombre] = useState('')
  const [formFamilia, setFormFamilia] = useState<Perfume['familia']>('Amaderada')
  const [formGenero, setFormGenero] = useState<Perfume['genero']>('Unisex')
  const [formImagenUrl, setFormImagenUrl] = useState('')
  const [formSubtitulo, setFormSubtitulo] = useState('')
  const [formDescripcion, setFormDescripcion] = useState('')

  const [formPrecio5, setFormPrecio5] = useState('5')
  const [formOferta5, setFormOferta5] = useState('')
  const [formPrecio10, setFormPrecio10] = useState('9')
  const [formOferta10, setFormOferta10] = useState('')
  const [formPrecioBotella, setFormPrecioBotella] = useState('')
  const [formOfertaBotella, setFormOfertaBotella] = useState('')
  const [guardandoAdmin, setGuardandoAdmin] = useState(false)

  const mostrarToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }

  const sincronizarConfigGlobal = async (nuevaTasa: number, nuevoTema: string, nuevoFondo: string) => {
    localStorage.setItem('mythos_tasa_bcv', String(nuevaTasa))
    localStorage.setItem('mythos_tema_id', nuevoTema)
    localStorage.setItem('mythos_hero_bg', nuevoFondo)
    try {
      await fetch(`${FIREBASE_BASE_URL}/config.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tasaBcv: nuevaTasa,
          temaId: nuevoTema,
          heroBgUrl: nuevoFondo,
        }),
      })
    } catch {
      // Silencioso
    }
  }

  const consultarTasaBcvAutomatica = async (notificar = false) => {
    setActualizandoTasa(true)
    try {
      const resp = await fetch(DOLAR_BCV_API_URL)
      if (!resp.ok) throw new Error('Error en API BCV')
      const json = await resp.json()
      const valor = Number(json?.promedio ?? json?.venta ?? json?.compra)
      if (valor && Number.isFinite(valor) && valor > 0) {
        setTasaBcv(valor)
        setTasaInput(String(valor))
        setOrigenTasa('auto')
        localStorage.setItem('mythos_tasa_bcv', String(valor))
        if (notificar) {
          mostrarToast(`Tasa BCV actualizada: Bs. ${valor.toFixed(2)}`)
        }
      }
    } catch {
      if (notificar) {
        mostrarToast('No se pudo consultar la API; usando última tasa guardada')
      }
    } finally {
      setActualizandoTasa(false)
    }
  }

  useEffect(() => {
    fetch(`${FIREBASE_BASE_URL}/catalogo.json`)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setCatalogo(data.filter(Boolean).map((item, idx) => normalizarPerfume(item, idx)))
        } else if (data && typeof data === 'object') {
          const lista = Object.values(data).filter(Boolean) as Partial<PerfumeExtendido>[]
          if (lista.length > 0) {
            setCatalogo(lista.map((item, idx) => normalizarPerfume(item, idx)))
          }
        }
      })
      .catch(() => {
        try {
          const local = localStorage.getItem('mythos_catalogo_v3')
          if (local) {
            const parsed = JSON.parse(local)
            if (Array.isArray(parsed) && parsed.length > 0) {
              setCatalogo(parsed.map((item, idx) => normalizarPerfume(item, idx)))
            }
          }
        } catch {
          // Respaldo por defecto
        }
      })

    fetch(`${FIREBASE_BASE_URL}/config.json`)
      .then((r) => r.json())
      .then((cfg) => {
        if (cfg && typeof cfg === 'object') {
          if (cfg.tasaBcv && Number(cfg.tasaBcv) > 0) {
            setTasaBcv(Number(cfg.tasaBcv))
            setTasaInput(String(cfg.tasaBcv))
            localStorage.setItem('mythos_tasa_bcv', String(cfg.tasaBcv))
          }
          if (cfg.temaId) {
            setTemaId(String(cfg.temaId))
            localStorage.setItem('mythos_tema_id', String(cfg.temaId))
          }
          if (cfg.heroBgUrl) {
            setHeroBgUrl(String(cfg.heroBgUrl))
            localStorage.setItem('mythos_hero_bg', String(cfg.heroBgUrl))
          }
        }
      })
      .catch(() => {
        // Usa configuración local
      })
      .finally(() => {
        consultarTasaBcvAutomatica(false)
      })
  }, [])

  const sincronizarCatalogo = async (nuevoCatalogo: PerfumeExtendido[]) => {
    const limpio = nuevoCatalogo.map((item, idx) => normalizarPerfume(item, idx))
    setCatalogo(limpio)
    localStorage.setItem('mythos_catalogo_v3', JSON.stringify(limpio))
    try {
      await fetch(`${FIREBASE_BASE_URL}/catalogo.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(limpio),
      })
    } catch {
      // Mantiene respaldo local
    }
  }

  const guardarTasaBcvManual = async () => {
    const val = Number(tasaInput)
    if (!val || val <= 0) return
    setTasaBcv(val)
    setOrigenTasa('manual')
    await sincronizarConfigGlobal(val, temaId, heroBgUrl)
    mostrarToast(`Tasa manual guardada: Bs. ${val.toFixed(2)}`)
  }

  const cambiarTemaVisual = async (nuevoId: string) => {
    setTemaId(nuevoId)
    await sincronizarConfigGlobal(tasaBcv, nuevoId, heroBgUrl)
    mostrarToast('Paleta de colores aplicada')
  }

  const actualizarFondoHero = async (url: string) => {
    const limpia = url.trim() || HERO_BG_DEFAULT
    setHeroBgUrl(limpia)
    await sincronizarConfigGlobal(tasaBcv, temaId, limpia)
    mostrarToast('Fondo de portada actualizado')
  }

  const abrirAccesoAdmin = () => {
    setMenuAbierto(false)
    if (esAdmin) {
      setPanelAdminAbierto(true)
      return
    }
    setPinInput('')
    setPinError('')
    setPinModalAbierto(true)
  }

  const verificarPin = (e: FormEvent) => {
    e.preventDefault()
    if (pinInput.trim() === ADMIN_PIN) {
      setEsAdmin(true)
      setPinModalAbierto(false)
      setPanelAdminAbierto(true)
      setPinInput('')
      setPinError('')
      mostrarToast('Modo Administrador habilitado')
    } else {
      setPinError('Código incorrecto')
    }
  }

  const limpiarFormularioAdmin = () => {
    setEditandoId(null)
    setFormMarca('')
    setFormNombre('')
    setFormFamilia('Amaderada')
    setFormGenero('Unisex')
    setFormImagenUrl('')
    setFormSubtitulo('')
    setFormDescripcion('')
    setFormPrecio5('5')
    setFormOferta5('')
    setFormPrecio10('9')
    setFormOferta10('')
    setFormPrecioBotella('')
    setFormOfertaBotella('')
  }

  const iniciarEdicionPerfume = (p: PerfumeExtendido) => {
    setEditandoId(p.id)
    setFormMarca(p.marca)
    setFormNombre(p.nombre)
    setFormFamilia(p.familia)
    setFormGenero(p.genero)
    setFormImagenUrl(p.imagenUrl)
    setFormSubtitulo(p.subtituloNotas)
    setFormDescripcion(p.descripcion)

    const p5 = p.presentaciones.find((x) => x.ml.includes('5'))
    const p10 = p.presentaciones.find((x) => x.ml.includes('10 ') || x.ml === '10 ML')
    const pBot = p.presentaciones.find(
      (x) => x.ml.toLowerCase().includes('sellado') || x.ml.includes('60') || x.ml.includes('100'),
    )

    setFormPrecio5(p5 ? String(p5.precio) : '')
    setFormOferta5(p5?.precioOferta ? String(p5.precioOferta) : '')
    setFormPrecio10(p10 ? String(p10.precio) : '')
    setFormOferta10(p10?.precioOferta ? String(p10.precioOferta) : '')
    setFormPrecioBotella(pBot ? String(pBot.precio) : '')
    setFormOfertaBotella(pBot?.precioOferta ? String(pBot.precioOferta) : '')
    setPanelAdminAbierto(true)
  }

  const guardarPerfumeAdmin = async (e: FormEvent) => {
    e.preventDefault()
    if (!formNombre.trim() || !formImagenUrl.trim()) return

    const presentaciones: PresentacionExtendida[] = []
    if (Number(formPrecio5) > 0) {
      presentaciones.push({
        ml: '5 ML',
        precio: Number(formPrecio5),
        precioOferta: Number(formOferta5) > 0 ? Number(formOferta5) : undefined,
        disponible: true,
      })
    }
    if (Number(formPrecio10) > 0) {
      presentaciones.push({
        ml: '10 ML',
        precio: Number(formPrecio10),
        precioOferta: Number(formOferta10) > 0 ? Number(formOferta10) : undefined,
        disponible: true,
      })
    }
    if (Number(formPrecioBotella) > 0) {
      presentaciones.push({
        ml: '100 ML Sellado',
        precio: Number(formPrecioBotella),
        precioOferta: Number(formOfertaBotella) > 0 ? Number(formOfertaBotella) : undefined,
        disponible: true,
      })
    }

    const notasParsed = formSubtitulo
      .split('·')
      .map((s) => s.trim())
      .filter(Boolean)

    setGuardandoAdmin(true)

    if (editandoId) {
      const actualizado = catalogo.map((item) =>
        item.id === editandoId
          ? {
              ...item,
              marca: formMarca.trim().toUpperCase() || item.marca,
              nombre: formNombre.trim(),
              familia: formFamilia,
              genero: formGenero,
              imagenUrl: formImagenUrl.trim(),
              subtituloNotas: formSubtitulo.trim() || item.subtituloNotas,
              descripcion: formDescripcion.trim() || item.descripcion,
              notasSalida: notasParsed.length > 0 ? notasParsed : item.notasSalida,
              presentaciones: presentaciones.length > 0 ? presentaciones : item.presentaciones,
            }
          : item,
      )
      await sincronizarCatalogo(actualizado)
      mostrarToast('Perfume actualizado')
    } else {
      const nuevo: PerfumeExtendido = {
        id: `${formNombre.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`,
        marca: formMarca.trim().toUpperCase() || 'NICHO',
        nombre: formNombre.trim(),
        familia: formFamilia,
        genero: formGenero,
        imagenUrl: formImagenUrl.trim(),
        subtituloNotas: formSubtitulo.trim() || 'Notas seleccionadas · Alta fijación',
        descripcion:
          formDescripcion.trim() ||
          `Fragancia ${formFamilia.toLowerCase()} de proyección envolvente disponible en decants y presentación completa.`,
        notasSalida: notasParsed.length > 0 ? notasParsed.slice(0, 2) : ['Notas Frescas', 'Especias'],
        notasCorazon: ['Acorde Aromático', 'Esencia Pura'],
        notasFondo: ['Ámbar', 'Almizcle', 'Maderas Nobles'],
        intensidad: 4,
        duracionHoras: '8-10 horas',
        presentaciones: presentaciones.length > 0 ? presentaciones : [{ ml: '5 ML', precio: 5, disponible: true }],
      }
      await sincronizarCatalogo([nuevo, ...catalogo])
      mostrarToast('Perfume publicado en el catálogo')
    }

    setGuardandoAdmin(false)
    limpiarFormularioAdmin()
  }

  const eliminarPerfume = async (p: PerfumeExtendido) => {
    if (!window.confirm(`¿Eliminar "${p.marca} - ${p.nombre}" del catálogo?`)) return
    const actualizado = catalogo.filter((item) => item.id !== p.id)
    await sincronizarCatalogo(actualizado)
    if (editandoId === p.id) limpiarFormularioAdmin()
    mostrarToast('Perfume eliminado')
  }

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    return catalogo.filter((p) => {
      if (familiaActiva !== 'Todas' && p.familia !== familiaActiva) return false
      if (generoActivo !== 'Todos' && p.genero !== generoActivo) return false
      if (!q) return true
      return [
        p.nombre,
        p.marca,
        p.subtituloNotas,
        p.familia,
        ...(p.notasSalida || []),
        ...(p.notasCorazon || []),
        ...(p.notasFondo || []),
      ]
        .join(' ')
        .toLowerCase()
        .includes(q)
    })
  }, [catalogo, busqueda, familiaActiva, generoActivo])

  const agregarABolsa = (perfume: PerfumeExtendido, presentacion: PresentacionExtendida) => {
    const precioEfectivoUsd = obtenerPrecioEfectivo(presentacion)
    const key = `${perfume.id}__${presentacion.ml}`
    setBolsa((prev) => {
      const existe = prev.find((i) => i.key === key)
      if (existe) {
        return prev.map((i) => (i.key === key ? { ...i, cantidad: i.cantidad + 1 } : i))
      }
      return [...prev, { key, perfume, presentacion, precioEfectivoUsd, cantidad: 1 }]
    })
    mostrarToast(`${perfume.nombre} (${presentacion.ml}) añadido`)
  }

  const cambiarCantidadBolsa = (key: string, delta: number) => {
    setBolsa((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, cantidad: i.cantidad + delta } : i))
        .filter((i) => i.cantidad > 0),
    )
  }

  const totalBolsaUsd = useMemo(
    () => bolsa.reduce((sum, i) => sum + i.precioEfectivoUsd * i.cantidad, 0),
    [bolsa],
  )

  const totalItemsBolsa = useMemo(() => bolsa.reduce((sum, i) => sum + i.cantidad, 0), [bolsa])

  const enviarPedidoWhatsApp = () => {
    if (bolsa.length === 0) return
    const lineas = bolsa.map((i) => {
      const subUsd = i.precioEfectivoUsd * i.cantidad
      return `• *${i.cantidad}x* ${i.perfume.marca} - ${i.perfume.nombre} (${i.presentacion.ml}) — $${subUsd.toFixed(
        2,
      )} (${formatearBs(subUsd, tasaBcv)})`
    })
    const texto = [
      'Hola *MYTHOS ESSENCE*, me gustaría realizar el siguiente pedido:',
      '',
      ...lineas,
      '',
      `*Total Divisa:* $${totalBolsaUsd.toFixed(2)} USD`,
      `*Total Bolívares (Tasa ${tasaBcv.toFixed(2)}):* ${formatearBs(totalBolsaUsd, tasaBcv)}`,
      '¿Me confirman disponibilidad y métodos de pago?',
    ].join('\n')

    window.open(`https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(texto)}`, '_blank')
  }

  const abrirDetalle = (p: PerfumeExtendido) => {
    const seguro = normalizarPerfume(p, 0)
    setPerfumeDetalle(seguro)
    setPresSeleccionada(seguro.presentaciones[0] ?? null)
  }

  const perfumeHero = catalogo[0] ?? PERFUMES_INICIALES[0]

  return (
    <div style={{ backgroundColor: tema.bg, color: tema.text }} className="min-h-screen transition-colors duration-300">
      {toast && (
        <div
          style={{ backgroundColor: tema.accent, color: tema.bg }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[80] flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold shadow-2xl"
        >
          <Check size={15} />
          <span>{toast}</span>
        </div>
      )}

      {esAdmin && (
        <div style={{ backgroundColor: tema.accent, color: tema.bg }} className="px-4 py-2 text-xs font-bold">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 uppercase tracking-wider">
              <ShieldCheck size={15} /> Modo Administrador · Tasa BCV: Bs. {tasaBcv.toFixed(2)}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  limpiarFormularioAdmin()
                  setPanelAdminAbierto(true)
                }}
                style={{ backgroundColor: tema.bg, color: tema.accent }}
                className="px-3 py-1 uppercase tracking-wider text-[11px] font-extrabold"
              >
                + Gestionar Catálogo / Precios / Colores
              </button>
              <button
                type="button"
                onClick={() => {
                  setEsAdmin(false)
                  setPanelAdminAbierto(false)
                  mostrarToast('Sesión de administrador cerrada')
                }}
                className="px-2.5 py-1 border border-black/30 hover:bg-black/10 uppercase tracking-wider text-[11px]"
              >
                Salir
              </button>
            </div>
          </div>
        </div>
      )}

      <header
        style={{ backgroundColor: `${tema.bg}D9` }}
        className="sticky top-0 z-40 backdrop-blur-md border-b border-white/10"
      >
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setMenuAbierto(true)}
            aria-label="Abrir menú"
            className="p-2 hover:opacity-80 transition-opacity"
          >
            <Menu size={24} strokeWidth={1.6} />
          </button>

          <a href="#" className="tracking-[0.28em] text-sm sm:text-base font-semibold uppercase">
            MYTHOS <span style={{ color: tema.accent }}>ESSENCE</span>
          </a>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setBuscadorAbierto((v) => !v)}
              aria-label="Buscar"
              className="w-10 h-10 flex items-center justify-center border border-white/15 hover:border-white/40 transition-colors"
            >
              <Search size={18} strokeWidth={1.6} />
            </button>

            <button
              type="button"
              onClick={() => setBolsaAbierta(true)}
              aria-label="Bolsa de pedido"
              className="relative w-10 h-10 flex items-center justify-center border border-white/15 hover:border-white/40 transition-colors"
            >
              <ShoppingBag size={18} strokeWidth={1.6} />
              {totalItemsBolsa > 0 && (
                <span
                  style={{ backgroundColor: tema.accent, color: tema.bg }}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full text-[10px] font-extrabold flex items-center justify-center"
                >
                  {totalItemsBolsa}
                </span>
              )}
            </button>
          </div>
        </div>

        {buscadorAbierto && (
          <div style={{ backgroundColor: tema.surface }} className="border-t border-white/10 px-4 py-3">
            <div className="max-w-2xl mx-auto relative">
              <Search size={16} style={{ color: tema.accent }} className="absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                autoFocus
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar por perfume, marca (Lattafa, Dior, Armaf) o nota (vainilla, oud)..."
                style={{ backgroundColor: tema.bg }}
                className="w-full pl-10 pr-9 py-2.5 border border-white/15 text-sm outline-none"
              />
              {busqueda && (
                <button
                  type="button"
                  onClick={() => setBusqueda('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 pointer-events-none">
          <img
            src={heroBgUrl}
            alt=""
            className="w-full h-full object-cover object-center opacity-30"
          />
          <div
            style={{
              background: `linear-gradient(to right, ${tema.bg}F2, ${tema.bg}CC, ${tema.bg}80)`,
            }}
            className="absolute inset-0"
          />
          <div
            style={{
              background: `linear-gradient(to top, ${tema.bg}, transparent, ${tema.bg}B3)`,
            }}
            className="absolute inset-0"
          />
        </div>

        <div className="relative max-w-6xl mx-auto px-4 py-14 md:py-24 grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-5 z-10">
            <span
              style={{ color: tema.accent, borderColor: `${tema.accent}4D`, backgroundColor: `${tema.accent}1A` }}
              className="inline-flex items-center gap-2 px-3 py-1 border text-[11px] uppercase tracking-[0.25em] font-semibold"
            >
              <Sparkles size={13} /> Alta Perfumería & Decants Originales
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl leading-[1.08] font-medium drop-shadow">
              El perfume como{' '}
              <span style={{ color: tema.accent }} className="italic">
                firma personal
              </span>{' '}
              antes de decir una palabra.
            </h1>
            <p style={{ color: tema.muted }} className="text-sm sm:text-base max-w-md leading-relaxed">
              Explora fragancias árabes, diseñador y nicho en presentaciones de 5 ML, 10 ML y frascos sellados. Precios en divisa y bolívares al día.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="#catalogo"
                style={{ backgroundColor: tema.accent, color: tema.bg }}
                className="px-6 py-3.5 text-xs font-extrabold uppercase tracking-[0.2em] shadow-lg transition-opacity hover:opacity-90"
              >
                Explorar Catálogo
              </a>
              <a
                href="#familias"
                style={{ backgroundColor: `${tema.bg}99` }}
                className="px-6 py-3.5 backdrop-blur-sm border border-white/25 hover:border-white/50 text-xs font-bold uppercase tracking-[0.2em] transition-colors"
              >
                Familias Olfativas
              </a>
            </div>
          </div>

          <div className="relative flex justify-center items-center py-4">
            <div className="relative z-10 w-full max-w-[340px] sm:max-w-[380px]">
              <div
                style={{ borderColor: `${tema.accent}59` }}
                className="absolute -inset-2.5 border translate-x-2 translate-y-2 pointer-events-none"
              />
              <button
                type="button"
                onClick={() => abrirDetalle(perfumeHero)}
                style={{ borderColor: `${tema.accent}99`, backgroundColor: tema.card }}
                className="w-full aspect-[4/3] relative overflow-hidden border shadow-[0_25px_65px_rgba(0,0,0,0.85)] block text-left group"
              >
                <img
                  src={perfumeHero.imagenUrl}
                  alt={perfumeHero.nombre}
                  className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500"
                />
                <div
                  style={{
                    background: `linear-gradient(to top, ${tema.bg}E6 0%, ${tema.bg}80 45%, transparent 100%)`,
                  }}
                  className="absolute inset-x-0 bottom-0 px-4 py-3"
                >
                  <p style={{ color: tema.accent }} className="text-[10px] tracking-[0.22em] uppercase font-bold">
                    {perfumeHero.marca}
                  </p>
                  <p className="font-serif-editorial text-xl sm:text-2xl text-white leading-tight">
                    {perfumeHero.nombre}
                  </p>
                </div>
              </button>
            </div>
          </div>
        </div>
      </section>

      <section id="catalogo" className="max-w-6xl mx-auto px-3 sm:px-4 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p style={{ color: tema.accent }} className="text-[11px] uppercase tracking-[0.25em]">
              Colección Disponible · BCV Auto: Bs. {tasaBcv.toFixed(2)}
            </p>
            <h2 className="text-3xl sm:text-4xl font-medium mt-1">Catálogo de Fragancias</h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {(['Todos', 'Hombre', 'Mujer', 'Unisex'] as const).map((g) => (
              <button
                type="button"
                key={g}
                onClick={() => setGeneroActivo(g)}
                style={
                  generoActivo === g
                    ? { backgroundColor: tema.accent, borderColor: tema.accent, color: tema.bg }
                    : { color: tema.muted }
                }
                className="px-3 py-1.5 text-xs uppercase tracking-wider font-semibold border border-white/15 transition-colors"
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6">
          <SlidersHorizontal size={14} style={{ color: tema.accent }} className="shrink-0 mr-1" />
          {['Todas', ...FAMILIAS.map((f) => f.nombre)].map((fam) => (
            <button
              type="button"
              key={fam}
              onClick={() => setFamiliaActiva(fam)}
              style={
                familiaActiva === fam
                  ? { color: tema.accent, borderColor: `${tema.accent}80` }
                  : { backgroundColor: tema.surface, color: tema.muted }
              }
              className={`px-3.5 py-1.5 text-xs whitespace-nowrap tracking-wider uppercase transition-colors border ${
                familiaActiva === fam ? 'bg-white/15 font-bold' : 'border-white/10 hover:text-white'
              }`}
            >
              {fam}
            </button>
          ))}
        </div>

        {filtrados.length === 0 ? (
          <div style={{ backgroundColor: tema.surface }} className="py-16 text-center border border-white/10">
            <p style={{ color: tema.muted }} className="text-sm">
              No encontramos fragancias con ese filtro.
            </p>
            <button
              type="button"
              onClick={() => {
                setBusqueda('')
                setFamiliaActiva('Todas')
                setGeneroActivo('Todos')
              }}
              style={{ color: tema.accent }}
              className="mt-3 text-xs uppercase tracking-widest underline"
            >
              Limpiar filtros
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-l border-white/10">
            {filtrados.map((p) => {
              const presBase = p.presentaciones?.[0]
              const tieneOferta =
                presBase &&
                presBase.precioOferta &&
                presBase.precioOferta > 0 &&
                presBase.precioOferta < presBase.precio
              const precioActivoUsd = presBase ? obtenerPrecioEfectivo(presBase) : 0

              return (
                <article
                  key={p.id}
                  style={{ backgroundColor: tema.card }}
                  className="group border-r border-b border-white/10 flex flex-col justify-between transition-colors hover:brightness-110 relative"
                >
                  {esAdmin && (
                    <div className="absolute top-2.5 right-2.5 z-20 flex gap-1">
                      <button
                        type="button"
                        onClick={() => iniciarEdicionPerfume(p)}
                        title="Editar perfume"
                        style={{ color: tema.accent, borderColor: `${tema.accent}99`, backgroundColor: `${tema.bg}E6` }}
                        className="w-8 h-8 border flex items-center justify-center transition-colors"
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => eliminarPerfume(p)}
                        title="Eliminar perfume"
                        style={{ backgroundColor: `${tema.bg}E6` }}
                        className="w-8 h-8 border border-red-500/60 text-red-400 hover:bg-red-500 hover:text-white flex items-center justify-center transition-colors"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  )}

                  <div>
                    <button
                      type="button"
                      onClick={() => abrirDetalle(p)}
                      style={{ backgroundColor: tema.surface }}
                      className="w-full aspect-[4/5] overflow-hidden relative block text-left"
                    >
                      <img
                        src={p.imagenUrl}
                        alt={p.nombre}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <span
                        style={{ backgroundColor: `${tema.bg}CC`, color: tema.accent, borderColor: `${tema.accent}4D` }}
                        className="absolute top-2.5 left-2.5 px-2 py-0.5 backdrop-blur-sm text-[10px] tracking-widest uppercase border"
                      >
                        {p.familia}
                      </span>

                      {tieneOferta && (
                        <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 bg-emerald-500 text-black text-[10px] font-extrabold uppercase tracking-wider">
                          Oferta Divisa
                        </span>
                      )}
                    </button>

                    <div className="p-3.5 sm:p-4">
                      <p style={{ color: tema.accent }} className="text-[10px] sm:text-[11px] uppercase tracking-[0.2em] font-semibold">
                        {p.marca}
                      </p>
                      <button type="button" onClick={() => abrirDetalle(p)} className="text-left block mt-1">
                        <h3 className="text-lg sm:text-xl leading-snug font-medium group-hover:opacity-90 transition-opacity">
                          {p.nombre}
                        </h3>
                      </button>

                      {presBase && (
                        <div className="mt-2.5 space-y-1">
                          <div className="flex items-baseline gap-2 flex-wrap">
                            {tieneOferta ? (
                              <>
                                <span className="text-base sm:text-lg font-extrabold text-emerald-400">
                                  ${precioActivoUsd} <span className="text-[10px] font-semibold uppercase">Divisa</span>
                                </span>
                                <span className="text-xs line-through text-white/40">${presBase.precio}</span>
                              </>
                            ) : (
                              <span style={{ color: tema.accent }} className="text-base sm:text-lg font-bold">
                                ${presBase.precio} <span className="text-[10px] font-normal opacity-80">USD</span>
                              </span>
                            )}
                            <span style={{ color: tema.muted }} className="text-[11px] uppercase tracking-wider">
                              · {presBase.ml}
                            </span>
                          </div>

                          <div
                            style={{ backgroundColor: `${tema.surface}`, borderColor: 'rgba(255,255,255,0.08)' }}
                            className="px-2 py-1 border text-[11px] font-semibold tracking-wide text-white/90"
                          >
                            {formatearBs(precioActivoUsd, tasaBcv)}
                          </div>
                        </div>
                      )}

                      {(p.presentaciones?.length ?? 0) > 1 && (
                        <p style={{ color: tema.muted }} className="text-[11px] mt-1.5 opacity-80">
                          {p.presentaciones
                            .slice(1)
                            .map((pr) => `${pr.ml} · $${obtenerPrecioEfectivo(pr)}`)
                            .join(' | ')}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="p-3.5 sm:p-4 pt-0 flex gap-1.5">
                    {(p.presentaciones || []).slice(0, 2).map((pr) => {
                      const val = obtenerPrecioEfectivo(pr)
                      return (
                        <button
                          key={pr.ml}
                          type="button"
                          onClick={() => agregarABolsa(p, pr)}
                          style={{ backgroundColor: tema.accent, color: tema.bg }}
                          className="flex-1 py-2.5 px-2 hover:opacity-90 text-[11px] font-extrabold uppercase tracking-wider transition-opacity truncate"
                        >
                          {pr.ml.replace(' Sellado', '')} · ${val}
                        </button>
                      )
                    })}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      <section id="familias" style={{ backgroundColor: tema.surface }} className="border-t border-white/10 py-14 px-4">
        <div className="max-w-6xl mx-auto">
          <p style={{ color: tema.accent }} className="text-[11px] uppercase tracking-[0.25em]">
            Guía de Selección
          </p>
          <h2 className="text-3xl sm:text-4xl font-medium mt-1 mb-8">Familias Olfativas</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {FAMILIAS.map((f) => (
              <button
                type="button"
                key={f.nombre}
                onClick={() => {
                  setFamiliaActiva(f.nombre)
                  document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' })
                }}
                style={{ backgroundColor: tema.bg }}
                className="p-5 text-left border border-white/10 hover:border-white/35 transition-all group"
              >
                <p style={{ color: tema.accent }} className="text-xs uppercase tracking-[0.2em] font-bold">
                  {f.nombre}
                </p>
                <p className="font-serif-editorial text-xl text-white mt-2">{f.desc}</p>
                <p style={{ color: tema.muted }} className="text-xs mt-3 opacity-80">
                  {f.notas}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 py-14">
        <div className="text-center max-w-xl mx-auto mb-8">
          <p style={{ color: tema.accent }} className="text-[11px] uppercase tracking-[0.25em]">
            Evolución en Piel
          </p>
          <h2 className="text-3xl sm:text-4xl font-medium mt-1">¿Cómo evoluciona un perfume?</h2>
        </div>

        <div style={{ backgroundColor: tema.surface }} className="grid grid-cols-3 border border-white/15">
          {[
            { id: 'salida', label: 'Salida', tiempo: '0 – 15 min' },
            { id: 'corazon', label: 'Corazón', tiempo: '15 min – 4 h' },
            { id: 'fondo', label: 'Fondo', tiempo: '4 h – 12+ h' },
          ].map((tab) => (
            <button
              type="button"
              key={tab.id}
              onClick={() => setFasePiramide(tab.id as 'salida' | 'corazon' | 'fondo')}
              style={
                fasePiramide === tab.id
                  ? { backgroundColor: tema.accent, color: tema.bg }
                  : { color: tema.muted }
              }
              className="p-4 text-center transition-colors border-r last:border-r-0 border-white/10"
            >
              <div className="text-xs uppercase tracking-widest font-extrabold">{tab.label}</div>
              <div className="text-[11px] mt-0.5 opacity-80 font-semibold">{tab.tiempo}</div>
            </button>
          ))}
        </div>

        <div style={{ backgroundColor: tema.card }} className="p-6 sm:p-8 border-x border-b border-white/15 text-center">
          <p className="font-serif-editorial text-2xl sm:text-3xl">
            {fasePiramide === 'salida' && 'Notas de Salida · El impacto inmediato'}
            {fasePiramide === 'corazon' && 'Notas de Corazón · La personalidad'}
            {fasePiramide === 'fondo' && 'Notas de Fondo · La firma inolvidable'}
          </p>
          <p style={{ color: tema.muted }} className="text-sm max-w-xl mx-auto mt-2 leading-relaxed">
            {fasePiramide === 'salida' &&
              'Primera impresión fresca y volátil al atomizar: cítricos, especias ligeras y frutas que despiertan los sentidos.'}
            {fasePiramide === 'corazon' &&
              'El alma real de la fragancia cuando asienta en piel: flores, lavanda, resinas y acordes aromáticos.'}
            {fasePiramide === 'fondo' &&
              'La estela duradera que queda en ropa y piel: maderas nobles, vainilla, ámbar y almizcle.'}
          </p>
        </div>
      </section>

      <section id="faq" style={{ backgroundColor: tema.surface }} className="border-t border-white/10 py-14 px-4">
        <div className="max-w-3xl mx-auto">
          <p style={{ color: tema.accent }} className="text-[11px] uppercase tracking-[0.25em]">
            Dudas Frecuentes
          </p>
          <h2 className="text-3xl sm:text-4xl font-medium mt-1 mb-6">Información sobre Decants</h2>

          <div className="divide-y divide-white/10 border-y border-white/10">
            {FAQS.map((item, idx) => (
              <div key={idx} className="py-4">
                <button
                  type="button"
                  onClick={() => setFaqAbierto(faqAbierto === idx ? null : idx)}
                  className="w-full flex items-center justify-between text-left gap-4 py-1"
                >
                  <span className="font-semibold text-sm sm:text-base">{item.q}</span>
                  <ChevronDown
                    size={18}
                    style={{ color: tema.accent }}
                    className={`shrink-0 transition-transform ${faqAbierto === idx ? 'rotate-180' : ''}`}
                  />
                </button>
                {faqAbierto === idx && (
                  <p style={{ color: tema.muted }} className="text-xs sm:text-sm mt-2.5 leading-relaxed">
                    {item.a}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer style={{ color: tema.muted }} className="border-t border-white/10 py-10 px-4 text-center text-xs">
        <p style={{ color: tema.text }} className="tracking-[0.28em] uppercase font-semibold">
          MYTHOS <span style={{ color: tema.accent }}>ESSENCE</span>
        </p>
        <p className="mt-2">Caracas, Venezuela · Fragancias 100% Originales & Decants</p>
      </footer>

      {menuAbierto && (
        <div className="fixed inset-0 z-50 flex bg-black/70 backdrop-blur-sm">
          <div style={{ backgroundColor: tema.card }} className="w-72 border-r border-white/10 p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-white/10">
                <span style={{ color: tema.accent }} className="tracking-[0.25em] text-xs font-bold uppercase">
                  MYTHOS ESSENCE
                </span>
                <button type="button" onClick={() => setMenuAbierto(false)} className="text-white/60 hover:text-white">
                  <X size={20} />
                </button>
              </div>
              <nav className="mt-6 space-y-4 text-sm uppercase tracking-widest">
                <a href="#catalogo" onClick={() => setMenuAbierto(false)} className="block py-1 hover:opacity-80">
                  Catálogo
                </a>
                <a href="#familias" onClick={() => setMenuAbierto(false)} className="block py-1 hover:opacity-80">
                  Familias Olfativas
                </a>
                <a href="#faq" onClick={() => setMenuAbierto(false)} className="block py-1 hover:opacity-80">
                  Preguntas Frecuentes
                </a>
              </nav>
            </div>

            <div className="pt-6 border-t border-white/10 space-y-3">
              <button
                type="button"
                onClick={abrirAccesoAdmin}
                style={{ borderColor: `${tema.accent}80`, color: tema.accent }}
                className="w-full py-2.5 px-3 border hover:bg-white/10 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
              >
                {esAdmin ? <Unlock size={14} /> : <Lock size={14} />}
                Acceso a Administrador
              </button>
            </div>
          </div>
          <div className="flex-1" onClick={() => setMenuAbierto(false)} />
        </div>
      )}

      {pinModalAbierto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <form
            onSubmit={verificarPin}
            style={{ backgroundColor: tema.card }}
            className="border border-white/15 max-w-xs w-full p-6 space-y-4 text-center"
          >
            <div
              style={{ borderColor: `${tema.accent}66`, color: tema.accent }}
              className="w-11 h-11 mx-auto border flex items-center justify-center"
            >
              <Lock size={20} />
            </div>
            <div>
              <h3 className="text-2xl font-medium">Acceso a Administrador</h3>
              <p style={{ color: tema.muted }} className="text-xs mt-1">
                Ingresa tu código para gestionar perfumes, precios en Bs./Divisa y colores.
              </p>
            </div>
            <input
              type="password"
              inputMode="numeric"
              maxLength={8}
              autoFocus
              placeholder="••••"
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value)
                setPinError('')
              }}
              style={{ backgroundColor: tema.bg }}
              className="w-full p-3 text-center tracking-[0.5em] text-lg font-bold border border-white/20 text-white outline-none"
            />
            {pinError && <p className="text-xs text-red-400 font-semibold">{pinError}</p>}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPinModalAbierto(false)}
                style={{ color: tema.muted }}
                className="flex-1 py-2.5 border border-white/15 text-xs uppercase tracking-wider"
              >
                Cancelar
              </button>
              <button
                type="submit"
                style={{ backgroundColor: tema.accent, color: tema.bg }}
                className="flex-1 py-2.5 text-xs font-extrabold uppercase tracking-wider"
              >
                Entrar
              </button>
            </div>
          </form>
        </div>
      )}

      {bolsaAbierta && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
          <div className="flex-1" onClick={() => setBolsaAbierta(false)} />
          <div style={{ backgroundColor: tema.card }} className="w-full max-w-md border-l border-white/10 p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <h2 className="text-xl font-medium">Tu Selección ({totalItemsBolsa})</h2>
              <button type="button" onClick={() => setBolsaAbierta(false)} className="text-white/60 hover:text-white">
                <X size={22} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-3">
              {bolsa.length === 0 ? (
                <div style={{ color: tema.muted }} className="h-full flex flex-col items-center justify-center text-center text-sm">
                  <ShoppingBag size={40} strokeWidth={1.2} className="mb-3 opacity-50" />
                  <p>Tu bolsa está vacía.</p>
                  <p className="text-xs mt-1">Selecciona un decant o frasco del catálogo.</p>
                </div>
              ) : (
                bolsa.map((item) => {
                  const subUsd = item.precioEfectivoUsd * item.cantidad
                  return (
                    <div key={item.key} style={{ backgroundColor: tema.surface }} className="flex gap-3 p-3 border border-white/10">
                      <img src={item.perfume.imagenUrl} alt="" className="w-16 h-20 object-cover bg-black" />
                      <div className="flex-1 min-w-0">
                        <p style={{ color: tema.accent }} className="text-[10px] uppercase tracking-widest">
                          {item.perfume.marca}
                        </p>
                        <p className="font-serif-editorial text-lg leading-tight truncate">{item.perfume.nombre}</p>
                        <p style={{ color: tema.muted }} className="text-xs mt-0.5">
                          {item.presentacion.ml} · ${item.precioEfectivoUsd} c/u ({formatearBs(subUsd, tasaBcv)})
                        </p>

                        <div className="flex items-center justify-between mt-2.5">
                          <div className="inline-flex items-center border border-white/15">
                            <button type="button" onClick={() => cambiarCantidadBolsa(item.key, -1)} className="p-1.5">
                              <Minus size={12} />
                            </button>
                            <span className="px-2.5 text-xs font-bold">{item.cantidad}</span>
                            <button type="button" onClick={() => cambiarCantidadBolsa(item.key, 1)} className="p-1.5">
                              <Plus size={12} />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => cambiarCantidadBolsa(item.key, -item.cantidad)}
                            className="text-red-400 hover:text-red-300 p-1"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            {bolsa.length > 0 && (
              <div className="pt-4 border-t border-white/10 space-y-3">
                <div className="flex justify-between items-center">
                  <span style={{ color: tema.muted }} className="text-xs uppercase tracking-widest">
                    Total en Divisa
                  </span>
                  <span style={{ color: tema.accent }} className="text-2xl font-bold">
                    ${totalBolsaUsd.toFixed(2)} USD
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span style={{ color: tema.muted }}>Total Bolívares (Tasa {tasaBcv.toFixed(2)})</span>
                  <span className="font-bold text-white">{formatearBs(totalBolsaUsd, tasaBcv)}</span>
                </div>

                <button
                  type="button"
                  onClick={enviarPedidoWhatsApp}
                  style={{ backgroundColor: tema.accent, color: tema.bg }}
                  className="w-full py-3.5 font-extrabold text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
                >
                  <Send size={15} /> Tramitar por WhatsApp
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {perfumeDetalle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div style={{ backgroundColor: tema.card }} className="border border-white/15 max-w-2xl w-full max-h-[90vh] overflow-y-auto grid md:grid-cols-2 relative">
            <button
              type="button"
              onClick={() => setPerfumeDetalle(null)}
              style={{ backgroundColor: `${tema.bg}CC` }}
              className="absolute top-3 right-3 z-10 w-9 h-9 border border-white/15 flex items-center justify-center text-white"
            >
              <X size={18} />
            </button>

            <div style={{ backgroundColor: tema.surface }} className="aspect-square md:aspect-auto">
              <img src={perfumeDetalle.imagenUrl} alt={perfumeDetalle.nombre} className="w-full h-full object-cover" />
            </div>

            <div className="p-6 flex flex-col justify-between space-y-5">
              <div>
                <p style={{ color: tema.accent }} className="text-[11px] uppercase tracking-[0.22em] font-bold">
                  {perfumeDetalle.marca} · {perfumeDetalle.genero}
                </p>
                <h2 className="text-3xl font-medium mt-1">{perfumeDetalle.nombre}</h2>
                <p style={{ color: tema.muted }} className="text-xs mt-2 leading-relaxed">
                  {perfumeDetalle.descripcion}
                </p>

                <div className="mt-4 pt-4 border-t border-white/10 space-y-2 text-xs">
                  <div>
                    <span style={{ color: tema.accent }} className="font-bold uppercase tracking-wider">
                      Salida:{' '}
                    </span>
                    <span>{(perfumeDetalle.notasSalida || []).join(', ')}</span>
                  </div>
                  <div>
                    <span style={{ color: tema.accent }} className="font-bold uppercase tracking-wider">
                      Corazón:{' '}
                    </span>
                    <span>{(perfumeDetalle.notasCorazon || []).join(', ')}</span>
                  </div>
                  <div>
                    <span style={{ color: tema.accent }} className="font-bold uppercase tracking-wider">
                      Fondo:{' '}
                    </span>
                    <span>{(perfumeDetalle.notasFondo || []).join(', ')}</span>
                  </div>
                </div>

                <div style={{ color: tema.muted }} className="mt-4 flex items-center justify-between text-xs">
                  <span>
                    Duración: <b className="text-white">{perfumeDetalle.duracionHoras}</b>
                  </span>
                  <div className="flex items-center gap-1">
                    <span>Estela:</span>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <span
                        key={n}
                        style={{ backgroundColor: n <= perfumeDetalle.intensidad ? tema.accent : 'rgba(255,255,255,0.15)' }}
                        className="w-2.5 h-2.5"
                      />
                    ))}
                  </div>
                </div>

                <div className="mt-5">
                  <p style={{ color: tema.muted }} className="text-[11px] uppercase tracking-widest mb-2">
                    Elige presentación
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {(perfumeDetalle.presentaciones || []).map((pr) => {
                      const efectivo = obtenerPrecioEfectivo(pr)
                      const esOferta = pr.precioOferta && pr.precioOferta > 0 && pr.precioOferta < pr.precio
                      return (
                        <button
                          key={pr.ml}
                          type="button"
                          onClick={() => setPresSeleccionada(pr)}
                          style={
                            presSeleccionada?.ml === pr.ml
                              ? { borderColor: tema.accent, backgroundColor: `${tema.accent}26` }
                              : {}
                          }
                          className="p-2.5 border border-white/15 text-left transition-colors"
                        >
                          <div className="text-xs font-bold">{pr.ml}</div>
                          <div className="flex items-baseline gap-1.5 mt-0.5">
                            <span style={{ color: esOferta ? '#34D399' : tema.accent }} className="text-sm font-extrabold">
                              ${efectivo}
                            </span>
                            {esOferta && <span className="text-[10px] line-through opacity-50">${pr.precio}</span>}
                          </div>
                          <div className="text-[10px] text-white/80 mt-0.5">{formatearBs(efectivo, tasaBcv)}</div>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>

              {presSeleccionada && (
                <button
                  type="button"
                  onClick={() => {
                    agregarABolsa(perfumeDetalle, presSeleccionada)
                    setPerfumeDetalle(null)
                    setBolsaAbierta(true)
                  }}
                  style={{ backgroundColor: tema.accent, color: tema.bg }}
                  className="w-full py-3.5 font-extrabold text-xs uppercase tracking-[0.2em] hover:opacity-90 transition-opacity"
                >
                  Añadir · ${obtenerPrecioEfectivo(presSeleccionada)} ({formatearBs(obtenerPrecioEfectivo(presSeleccionada), tasaBcv)})
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {panelAdminAbierto && esAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div style={{ backgroundColor: tema.card }} className="border border-white/15 max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h2 className="text-2xl font-medium">
                  {editandoId ? 'Editar Perfume' : 'Panel de Administrador'}
                </h2>
                <p style={{ color: tema.muted }} className="text-xs">
                  Tasa BCV automática, paleta de colores y catálogo de perfumes.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPanelAdminAbierto(false)
                  limpiarFormularioAdmin()
                }}
                className="text-white/60 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ backgroundColor: tema.surface }} className="p-4 border border-white/10 space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <label style={{ color: tema.accent }} className="flex items-center gap-1.5 text-[11px] uppercase tracking-widest font-bold">
                  <DollarSign size={14} /> Tasa BCV ({origenTasa === 'auto' ? 'Automática' : 'Manual'})
                </label>
                <button
                  type="button"
                  onClick={() => consultarTasaBcvAutomatica(true)}
                  disabled={actualizandoTasa}
                  className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wider font-bold text-white/80 hover:text-white"
                >
                  <RefreshCw size={12} className={actualizandoTasa ? 'animate-spin' : ''} />
                  {actualizandoTasa ? 'Consultando...' : 'Sincronizar BCV'}
                </button>
              </div>
              <div className="flex gap-2">
                <input
                  type="number"
                  step="0.01"
                  value={tasaInput}
                  onChange={(e) => setTasaInput(e.target.value)}
                  style={{ backgroundColor: tema.bg }}
                  className="flex-1 p-2.5 border border-white/15 text-white font-bold outline-none"
                />
                <button
                  type="button"
                  onClick={guardarTasaBcvManual}
                  style={{ backgroundColor: tema.accent, color: tema.bg }}
                  className="px-4 font-extrabold uppercase tracking-wider"
                >
                  Guardar Manual
                </button>
              </div>
            </div>

            <div style={{ backgroundColor: tema.surface }} className="p-4 border border-white/10 space-y-2.5 text-xs">
              <label style={{ color: tema.accent }} className="flex items-center gap-1.5 text-[11px] uppercase tracking-widest font-bold">
                <Palette size={14} /> Tabla de Colores de la Tienda
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {TEMAS_DISPONIBLES.map((t) => {
                  const activo = t.id === temaId
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => cambiarTemaVisual(t.id)}
                      style={{
                        backgroundColor: t.bg,
                        borderColor: activo ? t.accent : 'rgba(255,255,255,0.15)',
                      }}
                      className="p-2.5 border text-left flex items-center justify-between transition-all"
                    >
                      <span className="text-[11px] font-semibold text-white truncate pr-2">{t.nombre}</span>
                      <span className="flex items-center gap-1 shrink-0">
                        <span style={{ backgroundColor: t.bg }} className="w-4 h-4 rounded-full border border-white/30" />
                        <span style={{ backgroundColor: t.accent }} className="w-4 h-4 rounded-full" />
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            <form onSubmit={guardarPerfumeAdmin} className="space-y-3 text-xs border-t border-white/10 pt-4">
              <p style={{ color: tema.accent }} className="flex items-center gap-1.5 text-[11px] uppercase tracking-widest font-bold">
                <Tag size={13} /> {editandoId ? 'Modificando Perfume Seleccionado' : 'Agregar Nuevo Perfume'}
              </p>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label style={{ color: tema.muted }} className="block mb-1">
                    Marca
                  </label>
                  <input
                    required
                    placeholder="Ej. LATTAFA"
                    value={formMarca}
                    onChange={(e) => setFormMarca(e.target.value)}
                    style={{ backgroundColor: tema.bg }}
                    className="w-full p-2.5 border border-white/15 text-white outline-none"
                  />
                </div>
                <div>
                  <label style={{ color: tema.muted }} className="block mb-1">
                    Nombre del Perfume *
                  </label>
                  <input
                    required
                    placeholder="Ej. Asad Zanzibar"
                    value={formNombre}
                    onChange={(e) => setFormNombre(e.target.value)}
                    style={{ backgroundColor: tema.bg }}
                    className="w-full p-2.5 border border-white/15 text-white outline-none"
                  />
                </div>
              </div>

              <div>
                <label style={{ color: tema.muted }} className="block mb-1">
                  Imagen del Perfume (URL o Subir desde tu equipo) *
                </label>
                <input
                  required
                  type="text"
                  placeholder="https://... o sube una foto abajo"
                  value={formImagenUrl}
                  onChange={(e) => setFormImagenUrl(e.target.value)}
                  style={{ backgroundColor: tema.bg }}
                  className="w-full p-2.5 border border-white/15 text-white outline-none mb-2"
                />
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const archivo = e.target.files?.[0]
                    if (!archivo) return
                    try {
                      const dataUrl = await archivoAImagenComprimida(archivo)
                      setFormImagenUrl(dataUrl)
                      mostrarToast('Imagen cargada y optimizada')
                    } catch {
                      mostrarToast('Error procesando imagen')
                    }
                  }}
                  style={{ backgroundColor: tema.surface }}
                  className="w-full p-2 border border-white/15 text-[11px] text-white/80 file:mr-3 file:py-1.5 file:px-3 file:border-0 file:text-[11px] file:font-bold file:uppercase file:bg-white/15 file:text-white hover:file:bg-white/25 cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label style={{ color: tema.muted }} className="block mb-1">
                    Familia Olfativa
                  </label>
                  <select
                    value={formFamilia}
                    onChange={(e) => setFormFamilia(e.target.value as Perfume['familia'])}
                    style={{ backgroundColor: tema.bg }}
                    className="w-full p-2.5 border border-white/15 text-white outline-none"
                  >
                    {FAMILIAS.map((f) => (
                      <option key={f.nombre} value={f.nombre}>
                        {f.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ color: tema.muted }} className="block mb-1">
                    Género
                  </label>
                  <select
                    value={formGenero}
                    onChange={(e) => setFormGenero(e.target.value as Perfume['genero'])}
                    style={{ backgroundColor: tema.bg }}
                    className="w-full p-2.5 border border-white/15 text-white outline-none"
                  >
                    <option value="Hombre">Hombre</option>
                    <option value="Mujer">Mujer</option>
                    <option value="Unisex">Unisex</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ color: tema.muted }} className="block mb-1">
                  Notas principales (separadas por · )
                </label>
                <input
                  placeholder="Ej. Vainilla · Coco · Incienso"
                  value={formSubtitulo}
                  onChange={(e) => setFormSubtitulo(e.target.value)}
                  style={{ backgroundColor: tema.bg }}
                  className="w-full p-2.5 border border-white/15 text-white outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <div style={{ backgroundColor: tema.surface }} className="p-2.5 border border-white/10 space-y-2">
                  <p className="font-bold text-white">5 ML (Decant)</p>
                  <div className="grid grid-cols-2 gap-1.5">
                    <div>
                      <label className="text-[10px] text-white/60 block">Regular ($)</label>
                      <input
                        type="number"
                        step="0.5"
                        value={formPrecio5}
                        onChange={(e) => setFormPrecio5(e.target.value)}
                        style={{ backgroundColor: tema.bg }}
                        className="w-full p-2 border border-white/15 text-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-emerald-400 block">Oferta ($)</label>
                      <input
                        type="number"
                        step="0.5"
                        placeholder="Opcional"
                        value={formOferta5}
                        onChange={(e) => setFormOferta5(e.target.value)}
                        style={{ backgroundColor: tema.bg }}
                        className="w-full p-2 border border-emerald-500/30 text-emerald-300 outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div style={{ backgroundColor: tema.surface }} className="p-2.5 border border-white/10 space-y-2">
                  <p className="font-bold text-white">10 ML (Decant)</p>
                  <div className="grid grid-cols-2 gap-1.5">
                    <div>
                      <label className="text-[10px] text-white/60 block">Regular ($)</label>
                      <input
                        type="number"
                        step="0.5"
                        value={formPrecio10}
                        onChange={(e) => setFormPrecio10(e.target.value)}
                        style={{ backgroundColor: tema.bg }}
                        className="w-full p-2 border border-white/15 text-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-emerald-400 block">Oferta ($)</label>
                      <input
                        type="number"
                        step="0.5"
                        placeholder="Opcional"
                        value={formOferta10}
                        onChange={(e) => setFormOferta10(e.target.value)}
                        style={{ backgroundColor: tema.bg }}
                        className="w-full p-2 border border-emerald-500/30 text-emerald-300 outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ backgroundColor: tema.surface }} className="p-2.5 border border-white/10 space-y-2">
                <p className="font-bold text-white">Frasco Completo Sellado (Opcional)</p>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] text-white/60 block">Precio Regular ($)</label>
                    <input
                      type="number"
                      step="1"
                      placeholder="Ej. 45"
                      value={formPrecioBotella}
                      onChange={(e) => setFormPrecioBotella(e.target.value)}
                      style={{ backgroundColor: tema.bg }}
                      className="w-full p-2 border border-white/15 text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-emerald-400 block">Oferta Divisa ($)</label>
                    <input
                      type="number"
                      step="1"
                      placeholder="Ej. 38"
                      value={formOfertaBotella}
                      onChange={(e) => setFormOfertaBotella(e.target.value)}
                      style={{ backgroundColor: tema.bg }}
                      className="w-full p-2 border border-emerald-500/30 text-emerald-300 outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                {editandoId && (
                  <button
                    type="button"
                    onClick={limpiarFormularioAdmin}
                    style={{ color: tema.muted }}
                    className="px-4 py-3 border border-white/20 uppercase font-bold tracking-wider"
                  >
                    Cancelar Edición
                  </button>
                )}
                <button
                  type="submit"
                  disabled={guardandoAdmin}
                  style={{ backgroundColor: tema.accent, color: tema.bg }}
                  className="flex-1 py-3 font-extrabold uppercase tracking-widest hover:opacity-90"
                >
                  {guardandoAdmin
                    ? 'Guardando...'
                    : editandoId
                      ? 'Guardar Cambios'
                      : 'Publicar Perfume en Catálogo'}
                </button>
              </div>
            </form>

            <div className="pt-4 border-t border-white/10 space-y-2 text-xs">
              <label style={{ color: tema.accent }} className="flex items-center gap-1.5 text-[11px] uppercase tracking-widest font-bold">
                <ImageIcon size={13} /> Imagen de Fondo de Portada
              </label>
              <div className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="URL (Ej. /hero-bg.jpg)"
                    value={heroBgUrl}
                    onChange={(e) => setHeroBgUrl(e.target.value)}
                    style={{ backgroundColor: tema.bg }}
                    className="flex-1 p-2 border border-white/15 text-white outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => actualizarFondoHero(heroBgUrl)}
                    className="px-3 bg-white/10 hover:bg-white/20 font-bold uppercase tracking-wider transition-colors"
                  >
                    Aplicar
                  </button>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const archivo = e.target.files?.[0]
                    if (!archivo) return
                    try {
                      const dataUrl = await archivoAImagenComprimida(archivo, 1280, 0.8)
                      setHeroBgUrl(dataUrl)
                      await actualizarFondoHero(dataUrl)
                      mostrarToast('Fondo cargado desde tu equipo')
                    } catch {
                      mostrarToast('Error cargando fondo')
                    }
                  }}
                  style={{ backgroundColor: tema.surface }}
                  className="w-full p-2 border border-white/15 text-[11px] text-white/80 file:mr-3 file:py-1.5 file:px-3 file:border-0 file:text-[11px] file:font-bold file:uppercase file:bg-white/15 file:text-white hover:file:bg-white/25 cursor-pointer"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-white/10">
              <p style={{ color: tema.muted }} className="text-[11px] uppercase tracking-widest mb-2">
                Perfumes en catálogo ({catalogo.length})
              </p>
              <div className="max-h-48 overflow-y-auto space-y-1.5">
                {catalogo.map((p) => (
                  <div
                    key={p.id}
                    style={{ backgroundColor: tema.bg }}
                    className="flex items-center justify-between text-xs px-3 py-2 border border-white/10"
                  >
                    <span className="truncate">
                      <b style={{ color: tema.accent }}>{p.marca}</b> · {p.nombre}
                    </span>
                    <div className="flex items-center gap-2 ml-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => iniciarEdicionPerfume(p)}
                        style={{ color: tema.accent }}
                        title="Editar"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => eliminarPerfume(p)}
                        className="text-red-400 hover:text-red-300"
                        title="Eliminar"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}