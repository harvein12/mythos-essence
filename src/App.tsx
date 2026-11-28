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
} from 'lucide-react'
import { PERFUMES_INICIALES, type Perfume, type Presentacion } from './data/perfumes'

interface ItemBolsa {
  key: string
  perfume: Perfume
  presentacion: Presentacion
  cantidad: number
}

const WHATSAPP_NUMERO = '584142381017'
const FIREBASE_CATALOGO_URL = 'https://perfumesvip-3a1d1-default-rtdb.firebaseio.com/mythos_essence_v2.json'
const ADMIN_PIN = '2026'

const HERO_BG_DEFAULT =
  'https://images.unsplash.com/photo-1615634260167-c8cdede054de?auto=format&fit=crop&w=1600&q=80'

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

// Garantiza que ningún perfume incompleto rompa la interfaz
function normalizarPerfume(raw: Partial<Perfume>, idx: number): Perfume {
  const presentacionesSeguras: Presentacion[] =
    Array.isArray(raw.presentaciones) && raw.presentaciones.length > 0
      ? raw.presentaciones.map((pr) => ({
          ml: String(pr?.ml || '5 ML'),
          precio: Number(pr?.precio) || 5,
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
  const [catalogo, setCatalogo] = useState<Perfume[]>(PERFUMES_INICIALES)
  const [busqueda, setBusqueda] = useState('')
  const [familiaActiva, setFamiliaActiva] = useState<string>('Todas')
  const [generoActivo, setGeneroActivo] = useState<string>('Todos')

  const [heroBgUrl, setHeroBgUrl] = useState<string>(
    () => localStorage.getItem('mythos_hero_bg') || HERO_BG_DEFAULT,
  )

  const [menuAbierto, setMenuAbierto] = useState(false)
  const [bolsaAbierta, setBolsaAbierta] = useState(false)
  const [buscadorAbierto, setBuscadorAbierto] = useState(false)
  const [perfumeDetalle, setPerfumeDetalle] = useState<Perfume | null>(null)
  const [presSeleccionada, setPresSeleccionada] = useState<Presentacion | null>(null)
  const [faqAbierto, setFaqAbierto] = useState<number | null>(0)

  const [fasePiramide, setFasePiramide] = useState<'salida' | 'corazon' | 'fondo'>('salida')

  const [bolsa, setBolsa] = useState<ItemBolsa[]>([])
  const [toast, setToast] = useState('')

  // Acceso a Administrador con código
  const [pinModalAbierto, setPinModalAbierto] = useState(false)
  const [pinInput, setPinInput] = useState('')
  const [pinError, setPinError] = useState('')
  const [esAdmin, setEsAdmin] = useState(false)
  const [panelAdminAbierto, setPanelAdminAbierto] = useState(false)

  // Formulario de crear / editar perfume
  const [editandoId, setEditandoId] = useState<string | null>(null)
  const [formMarca, setFormMarca] = useState('')
  const [formNombre, setFormNombre] = useState('')
  const [formFamilia, setFormFamilia] = useState<Perfume['familia']>('Amaderada')
  const [formGenero, setFormGenero] = useState<Perfume['genero']>('Unisex')
  const [formImagenUrl, setFormImagenUrl] = useState('')
  const [formSubtitulo, setFormSubtitulo] = useState('')
  const [formDescripcion, setFormDescripcion] = useState('')
  const [formPrecio5, setFormPrecio5] = useState('5')
  const [formPrecio10, setFormPrecio10] = useState('9')
  const [formPrecioBotella, setFormPrecioBotella] = useState('')
  const [guardandoAdmin, setGuardandoAdmin] = useState(false)

  useEffect(() => {
    fetch(FIREBASE_CATALOGO_URL)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setCatalogo(data.filter(Boolean).map((item, idx) => normalizarPerfume(item, idx)))
        } else if (data && typeof data === 'object') {
          const lista = Object.values(data).filter(Boolean) as Partial<Perfume>[]
          if (lista.length > 0) {
            setCatalogo(lista.map((item, idx) => normalizarPerfume(item, idx)))
          }
        }
      })
      .catch(() => {
        try {
          const local = localStorage.getItem('mythos_catalogo_v2')
          if (local) {
            const parsed = JSON.parse(local)
            if (Array.isArray(parsed) && parsed.length > 0) {
              setCatalogo(parsed.map((item, idx) => normalizarPerfume(item, idx)))
            }
          }
        } catch {
          // Ignorar error de lectura local
        }
      })
  }, [])

  const mostrarToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }

  const sincronizarCatalogo = async (nuevoCatalogo: Perfume[]) => {
    const limpio = nuevoCatalogo.map((item, idx) => normalizarPerfume(item, idx))
    setCatalogo(limpio)
    localStorage.setItem('mythos_catalogo_v2', JSON.stringify(limpio))
    try {
      await fetch(FIREBASE_CATALOGO_URL, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(limpio),
      })
    } catch {
      // Mantiene respaldo local
    }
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
    setFormPrecio10('9')
    setFormPrecioBotella('')
  }

  const iniciarEdicionPerfume = (p: Perfume) => {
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
    setFormPrecio10(p10 ? String(p10.precio) : '')
    setFormPrecioBotella(pBot ? String(pBot.precio) : '')
    setPanelAdminAbierto(true)
  }

  const guardarPerfumeAdmin = async (e: FormEvent) => {
    e.preventDefault()
    if (!formNombre.trim() || !formImagenUrl.trim()) return

    const presentaciones: Presentacion[] = []
    if (Number(formPrecio5) > 0) presentaciones.push({ ml: '5 ML', precio: Number(formPrecio5), disponible: true })
    if (Number(formPrecio10) > 0) presentaciones.push({ ml: '10 ML', precio: Number(formPrecio10), disponible: true })
    if (Number(formPrecioBotella) > 0)
      presentaciones.push({ ml: '100 ML Sellado', precio: Number(formPrecioBotella), disponible: true })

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
      const nuevo: Perfume = {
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

  const eliminarPerfume = async (p: Perfume) => {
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

  const agregarABolsa = (perfume: Perfume, presentacion: Presentacion) => {
    const key = `${perfume.id}__${presentacion.ml}`
    setBolsa((prev) => {
      const existe = prev.find((i) => i.key === key)
      if (existe) {
        return prev.map((i) => (i.key === key ? { ...i, cantidad: i.cantidad + 1 } : i))
      }
      return [...prev, { key, perfume, presentacion, cantidad: 1 }]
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
    () => bolsa.reduce((sum, i) => sum + i.presentacion.precio * i.cantidad, 0),
    [bolsa],
  )

  const totalItemsBolsa = useMemo(() => bolsa.reduce((sum, i) => sum + i.cantidad, 0), [bolsa])

  const enviarPedidoWhatsApp = () => {
    if (bolsa.length === 0) return
    const lineas = bolsa.map(
      (i) =>
        `• *${i.cantidad}x* ${i.perfume.marca} - ${i.perfume.nombre} (${i.presentacion.ml}) — $${(
          i.presentacion.precio * i.cantidad
        ).toFixed(2)}`,
    )
    const texto = [
      'Hola *MYTHOS ESSENCE*, me gustaría realizar el siguiente pedido:',
      '',
      ...lineas,
      '',
      `*Total estimado:* $${totalBolsaUsd.toFixed(2)} USD`,
      '¿Me confirman disponibilidad y métodos de pago?',
    ].join('\n')

    window.open(`https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(texto)}`, '_blank')
  }

  const abrirDetalle = (p: Perfume) => {
    const seguro = normalizarPerfume(p, 0)
    setPerfumeDetalle(seguro)
    setPresSeleccionada(seguro.presentaciones[0] ?? null)
  }

  const actualizarFondoHero = (url: string) => {
    const limpia = url.trim() || HERO_BG_DEFAULT
    setHeroBgUrl(limpia)
    localStorage.setItem('mythos_hero_bg', limpia)
    mostrarToast('Fondo de portada actualizado')
  }

  const perfumeHero = catalogo[0] ?? PERFUMES_INICIALES[0]

  return (
    <div className="min-h-screen bg-[#070B14] text-[#F4F1EA]">
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[80] flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#C9A66B] text-[#070B14] text-xs font-bold shadow-2xl">
          <Check size={15} />
          <span>{toast}</span>
        </div>
      )}

      {/* BARRA SUPERIOR ACTIVA SOLO CUANDO EL ADMIN INGRESA EL CÓDIGO */}
      {esAdmin && (
        <div className="bg-[#C9A66B] text-[#070B14] px-4 py-2 text-xs font-bold">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 uppercase tracking-wider">
              <ShieldCheck size={15} /> Modo Administrador Activo
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  limpiarFormularioAdmin()
                  setPanelAdminAbierto(true)
                }}
                className="px-3 py-1 bg-[#070B14] text-[#C9A66B] uppercase tracking-wider text-[11px] font-extrabold"
              >
                + Gestionar Catálogo
              </button>
              <button
                type="button"
                onClick={() => {
                  setEsAdmin(false)
                  setPanelAdminAbierto(false)
                  mostrarToast('Sesión de administrador cerrada')
                }}
                className="px-2.5 py-1 border border-[#070B14]/40 hover:bg-[#070B14]/10 uppercase tracking-wider text-[11px]"
              >
                Salir
              </button>
            </div>
          </div>
        </div>
      )}

      {/* NAVBAR */}
      <header className="sticky top-0 z-40 bg-[#070B14]/85 backdrop-blur-md border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setMenuAbierto(true)}
            aria-label="Abrir menú"
            className="p-2 text-[#F4F1EA] hover:text-[#C9A66B] transition-colors"
          >
            <Menu size={24} strokeWidth={1.6} />
          </button>

          <a href="#" className="tracking-[0.28em] text-sm sm:text-base font-semibold uppercase text-[#F4F1EA]">
            MYTHOS <span className="text-[#C9A66B]">ESSENCE</span>
          </a>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setBuscadorAbierto((v) => !v)}
              aria-label="Buscar"
              className="w-10 h-10 flex items-center justify-center border border-white/15 hover:border-[#C9A66B] text-[#F4F1EA] hover:text-[#C9A66B] transition-colors"
            >
              <Search size={18} strokeWidth={1.6} />
            </button>

            <button
              type="button"
              onClick={() => setBolsaAbierta(true)}
              aria-label="Bolsa de pedido"
              className="relative w-10 h-10 flex items-center justify-center border border-white/15 hover:border-[#C9A66B] text-[#F4F1EA] hover:text-[#C9A66B] transition-colors"
            >
              <ShoppingBag size={18} strokeWidth={1.6} />
              {totalItemsBolsa > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#C9A66B] text-[#070B14] text-[10px] font-extrabold flex items-center justify-center">
                  {totalItemsBolsa}
                </span>
              )}
            </button>
          </div>
        </div>

        {buscadorAbierto && (
          <div className="border-t border-white/10 bg-[#0B1120] px-4 py-3">
            <div className="max-w-2xl mx-auto relative">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#C9A66B]" />
              <input
                type="text"
                autoFocus
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar por perfume, marca (Lattafa, Dior, Armaf) o nota (vainilla, oud)..."
                className="w-full pl-10 pr-9 py-2.5 bg-[#070B14] border border-white/15 focus:border-[#C9A66B] text-sm text-[#F4F1EA] outline-none"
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

      {/* HERO EDITORIAL CON SELLO DE AGUA, HALO ORBITAL DORADO Y FONDO ATMOSFÉRICO */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 pointer-events-none">
          <img
            src={heroBgUrl}
            alt=""
            className="w-full h-full object-cover object-center opacity-25 scale-105 blur-[1px]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#070B14] via-[#070B14]/85 to-[#070B14]/50" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070B14] via-transparent to-[#070B14]/75" />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 flex items-center justify-center overflow-hidden"
        >
          <span className="font-serif-editorial italic text-[9rem] sm:text-[15rem] lg:text-[20rem] tracking-[0.12em] text-[#C9A66B]/[0.05] whitespace-nowrap">
            MYTHOS
          </span>
        </div>

        <div className="relative max-w-6xl mx-auto px-4 py-14 md:py-24 grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-5 z-10">
            <span className="inline-flex items-center gap-2 px-3 py-1 bg-[#C9A66B]/10 border border-[#C9A66B]/30 text-[11px] uppercase tracking-[0.25em] text-[#C9A66B] font-semibold">
              <Sparkles size={13} /> Alta Perfumería & Decants Originales
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl leading-[1.08] font-medium text-[#F4F1EA] drop-shadow">
              El perfume como <span className="italic text-[#C9A66B]">firma personal</span> antes de decir una palabra.
            </h1>
            <p className="text-sm sm:text-base text-[#CBD2E0] max-w-md leading-relaxed">
              Explora fragancias árabes, diseñador y nicho en presentaciones de 5 ML, 10 ML y frascos sellados. Extraídos directamente de botellas originales.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="#catalogo"
                className="px-6 py-3.5 bg-[#C9A66B] hover:bg-[#D8B87E] text-[#070B14] text-xs font-extrabold uppercase tracking-[0.2em] shadow-lg shadow-[#C9A66B]/20 transition-all"
              >
                Explorar Catálogo
              </a>
              <a
                href="#familias"
                className="px-6 py-3.5 bg-[#070B14]/60 backdrop-blur-sm border border-white/25 hover:border-[#C9A66B] text-[#F4F1EA] text-xs font-bold uppercase tracking-[0.2em] transition-colors"
              >
                Familias Olfativas
              </a>
            </div>
          </div>

          <div className="relative flex justify-center items-center py-4">
            <div className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-[radial-gradient(circle,rgba(201,166,107,0.32)_0%,rgba(30,58,138,0.14)_48%,transparent_72%)] blur-2xl pointer-events-none" />

            <div className="absolute w-[310px] h-[310px] sm:w-[390px] sm:h-[390px] rounded-full border border-[#C9A66B]/25 animate-[spin_38s_linear_infinite] pointer-events-none">
              <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#C9A66B]" />
            </div>
            <div className="absolute w-[350px] h-[350px] sm:w-[440px] sm:h-[440px] rounded-full border border-dashed border-white/10 animate-[spin_55s_linear_infinite_reverse] pointer-events-none" />

            <div className="relative z-10">
              <div className="absolute -inset-3 border border-[#C9A66B]/35 translate-x-2.5 translate-y-2.5 pointer-events-none" />
              <button
                type="button"
                onClick={() => abrirDetalle(perfumeHero)}
                className="w-64 sm:w-80 aspect-[4/5] relative overflow-hidden border border-[#C9A66B]/60 bg-[#0D1526] shadow-[0_25px_65px_rgba(0,0,0,0.9)] animate-float block text-left"
              >
                <img
                  src={perfumeHero.imagenUrl}
                  alt={perfumeHero.nombre}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#070B14] via-[#070B14]/85 to-transparent">
                  <p className="text-[10px] tracking-[0.22em] text-[#C9A66B] uppercase font-bold">{perfumeHero.marca}</p>
                  <p className="font-serif-editorial text-2xl text-white">{perfumeHero.nombre}</p>
                </div>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* CATÁLOGO */}
      <section id="catalogo" className="max-w-6xl mx-auto px-3 sm:px-4 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#C9A66B]">Colección Disponible</p>
            <h2 className="text-3xl sm:text-4xl font-medium mt-1">Catálogo de Fragancias</h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {(['Todos', 'Hombre', 'Mujer', 'Unisex'] as const).map((g) => (
              <button
                type="button"
                key={g}
                onClick={() => setGeneroActivo(g)}
                className={`px-3 py-1.5 text-xs uppercase tracking-wider font-semibold border transition-colors ${
                  generoActivo === g
                    ? 'bg-[#C9A66B] border-[#C9A66B] text-[#070B14]'
                    : 'border-white/15 text-[#A3ACBE] hover:border-white/40'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6">
          <SlidersHorizontal size={14} className="text-[#C9A66B] shrink-0 mr-1" />
          {['Todas', ...FAMILIAS.map((f) => f.nombre)].map((fam) => (
            <button
              type="button"
              key={fam}
              onClick={() => setFamiliaActiva(fam)}
              className={`px-3.5 py-1.5 text-xs whitespace-nowrap tracking-wider uppercase transition-colors ${
                familiaActiva === fam
                  ? 'bg-white/15 text-[#C9A66B] font-bold border border-[#C9A66B]/50'
                  : 'bg-[#0C1222] text-[#A3ACBE] border border-white/10 hover:text-white'
              }`}
            >
              {fam}
            </button>
          ))}
        </div>

        {filtrados.length === 0 ? (
          <div className="py-16 text-center border border-white/10 bg-[#0B1120]">
            <p className="text-[#A3ACBE] text-sm">No encontramos fragancias con ese filtro.</p>
            <button
              type="button"
              onClick={() => {
                setBusqueda('')
                setFamiliaActiva('Todas')
                setGeneroActivo('Todos')
              }}
              className="mt-3 text-xs uppercase tracking-widest text-[#C9A66B] underline"
            >
              Limpiar filtros
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-l border-white/10">
            {filtrados.map((p) => {
              const presBase = p.presentaciones?.[0]
              return (
                <article
                  key={p.id}
                  className="group border-r border-b border-white/10 bg-[#090E1A] flex flex-col justify-between transition-colors hover:bg-[#0D1426] relative"
                >
                  {esAdmin && (
                    <div className="absolute top-2.5 right-2.5 z-20 flex gap-1">
                      <button
                        type="button"
                        onClick={() => iniciarEdicionPerfume(p)}
                        title="Editar perfume"
                        className="w-8 h-8 bg-[#070B14]/90 border border-[#C9A66B]/60 text-[#C9A66B] hover:bg-[#C9A66B] hover:text-[#070B14] flex items-center justify-center transition-colors"
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => eliminarPerfume(p)}
                        title="Eliminar perfume"
                        className="w-8 h-8 bg-[#070B14]/90 border border-red-500/60 text-red-400 hover:bg-red-500 hover:text-white flex items-center justify-center transition-colors"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  )}

                  <div>
                    <button
                      type="button"
                      onClick={() => abrirDetalle(p)}
                      className="w-full aspect-[4/5] bg-[#10182C] overflow-hidden relative block text-left"
                    >
                      <img
                        src={p.imagenUrl}
                        alt={p.nombre}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <span className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-[#070B14]/80 backdrop-blur-sm text-[10px] tracking-widest uppercase text-[#C9A66B] border border-[#C9A66B]/30">
                        {p.familia}
                      </span>
                    </button>

                    <div className="p-3.5 sm:p-4">
                      <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#C9A66B] font-semibold">
                        {p.marca}
                      </p>
                      <button
                        type="button"
                        onClick={() => abrirDetalle(p)}
                        className="text-left block mt-1"
                      >
                        <h3 className="text-lg sm:text-xl leading-snug font-medium text-[#F4F1EA] group-hover:text-[#C9A66B] transition-colors">
                          {p.nombre}
                        </h3>
                      </button>

                      {presBase && (
                        <div className="mt-2">
                          <p className="text-base sm:text-lg font-bold text-[#C9A66B]">${presBase.precio}</p>
                          <p className="text-[11px] text-[#A3ACBE] tracking-wider uppercase">{presBase.ml}</p>
                        </div>
                      )}

                      {(p.presentaciones?.length ?? 0) > 1 && (
                        <p className="text-[11px] text-[#7D879C] mt-1">
                          {p.presentaciones
                            .slice(1)
                            .map((pr) => `${pr.ml} · $${pr.precio}`)
                            .join(' | ')}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="p-3.5 sm:p-4 pt-0 flex gap-1.5">
                    {(p.presentaciones || []).slice(0, 2).map((pr) => (
                      <button
                        key={pr.ml}
                        type="button"
                        onClick={() => agregarABolsa(p, pr)}
                        className="flex-1 py-2.5 px-2 bg-[#C9A66B] hover:bg-[#D9B97E] text-[#070B14] text-[11px] font-extrabold uppercase tracking-wider transition-colors truncate"
                      >
                        {pr.ml.replace(' Sellado', '')} · ${pr.precio}
                      </button>
                    ))}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      {/* FAMILIAS OLFATIVAS */}
      <section id="familias" className="border-t border-white/10 bg-[#0A101F] py-14 px-4">
        <div className="max-w-6xl mx-auto">
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#C9A66B]">Guía de Selección</p>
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
                className="p-5 text-left bg-[#070B14] border border-white/10 hover:border-[#C9A66B] transition-all group"
              >
                <p className="text-xs uppercase tracking-[0.2em] text-[#C9A66B] font-bold">{f.nombre}</p>
                <p className="font-serif-editorial text-xl text-white mt-2 group-hover:text-[#C9A66B] transition-colors">
                  {f.desc}
                </p>
                <p className="text-xs text-[#7D879C] mt-3">{f.notas}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* PIRÁMIDE OLFATIVA */}
      <section className="max-w-5xl mx-auto px-4 py-14">
        <div className="text-center max-w-xl mx-auto mb-8">
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#C9A66B]">Evolución en Piel</p>
          <h2 className="text-3xl sm:text-4xl font-medium mt-1">¿Cómo evoluciona un perfume?</h2>
        </div>

        <div className="grid grid-cols-3 border border-white/15 bg-[#0A101F]">
          {[
            { id: 'salida', label: 'Salida', tiempo: '0 – 15 min' },
            { id: 'corazon', label: 'Corazón', tiempo: '15 min – 4 h' },
            { id: 'fondo', label: 'Fondo', tiempo: '4 h – 12+ h' },
          ].map((tab) => (
            <button
              type="button"
              key={tab.id}
              onClick={() => setFasePiramide(tab.id as 'salida' | 'corazon' | 'fondo')}
              className={`p-4 text-center transition-colors border-r last:border-r-0 border-white/10 ${
                fasePiramide === tab.id ? 'bg-[#C9A66B] text-[#070B14]' : 'text-[#A3ACBE] hover:text-white'
              }`}
            >
              <div className="text-xs uppercase tracking-widest font-extrabold">{tab.label}</div>
              <div className={`text-[11px] mt-0.5 ${fasePiramide === tab.id ? 'text-[#070B14]/80 font-semibold' : 'text-[#7D879C]'}`}>
                {tab.tiempo}
              </div>
            </button>
          ))}
        </div>

        <div className="p-6 sm:p-8 border-x border-b border-white/15 bg-[#090E1A] text-center">
          <p className="font-serif-editorial text-2xl sm:text-3xl text-[#F4F1EA]">
            {fasePiramide === 'salida' && 'Notas de Salida · El impacto inmediato'}
            {fasePiramide === 'corazon' && 'Notas de Corazón · La personalidad'}
            {fasePiramide === 'fondo' && 'Notas de Fondo · La firma inolvidable'}
          </p>
          <p className="text-sm text-[#A3ACBE] max-w-xl mx-auto mt-2 leading-relaxed">
            {fasePiramide === 'salida' && 'Primera impresión fresca y volátil al atomizar: cítricos, especias ligeras y frutas que despiertan los sentidos.'}
            {fasePiramide === 'corazon' && 'El alma real de la fragancia cuando asienta en piel: flores, lavanda, resinas y acordes aromáticos.'}
            {fasePiramide === 'fondo' && 'La estela duradera que queda en ropa y piel: maderas nobles, vainilla, ámbar y almizcle.'}
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="border-t border-white/10 bg-[#0A101F] py-14 px-4">
        <div className="max-w-3xl mx-auto">
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#C9A66B]">Dudas Frecuentes</p>
          <h2 className="text-3xl sm:text-4xl font-medium mt-1 mb-6">Información sobre Decants</h2>

          <div className="divide-y divide-white/10 border-y border-white/10">
            {FAQS.map((item, idx) => (
              <div key={idx} className="py-4">
                <button
                  type="button"
                  onClick={() => setFaqAbierto(faqAbierto === idx ? null : idx)}
                  className="w-full flex items-center justify-between text-left gap-4 py-1"
                >
                  <span className="font-semibold text-sm sm:text-base text-[#F4F1EA]">{item.q}</span>
                  <ChevronDown
                    size={18}
                    className={`text-[#C9A66B] shrink-0 transition-transform ${faqAbierto === idx ? 'rotate-180' : ''}`}
                  />
                </button>
                {faqAbierto === idx && <p className="text-xs sm:text-sm text-[#A3ACBE] mt-2.5 leading-relaxed">{item.a}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/10 py-10 px-4 text-center text-xs text-[#7D879C]">
        <p className="tracking-[0.28em] uppercase text-[#F4F1EA] font-semibold">
          MYTHOS <span className="text-[#C9A66B]">ESSENCE</span>
        </p>
        <p className="mt-2">Caracas, Venezuela · Fragancias 100% Originales & Decants</p>
      </footer>

      {/* MENÚ LATERAL IZQUIERDO */}
      {menuAbierto && (
        <div className="fixed inset-0 z-50 flex bg-black/70 backdrop-blur-sm">
          <div className="w-72 bg-[#090E1A] border-r border-white/10 p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-white/10">
                <span className="tracking-[0.25em] text-xs font-bold uppercase text-[#C9A66B]">MYTHOS ESSENCE</span>
                <button type="button" onClick={() => setMenuAbierto(false)} className="text-white/60 hover:text-white">
                  <X size={20} />
                </button>
              </div>
              <nav className="mt-6 space-y-4 text-sm uppercase tracking-widest">
                <a href="#catalogo" onClick={() => setMenuAbierto(false)} className="block py-1 hover:text-[#C9A66B]">
                  Catálogo
                </a>
                <a href="#familias" onClick={() => setMenuAbierto(false)} className="block py-1 hover:text-[#C9A66B]">
                  Familias Olfativas
                </a>
                <a href="#faq" onClick={() => setMenuAbierto(false)} className="block py-1 hover:text-[#C9A66B]">
                  Preguntas Frecuentes
                </a>
              </nav>
            </div>

            <div className="pt-6 border-t border-white/10 space-y-3">
              <button
                type="button"
                onClick={abrirAccesoAdmin}
                className="w-full py-2.5 px-3 border border-[#C9A66B]/50 text-[#C9A66B] hover:bg-[#C9A66B] hover:text-[#070B14] text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
              >
                {esAdmin ? <Unlock size={14} /> : <Lock size={14} />}
                Acceso a Administrador
              </button>
            </div>
          </div>
          <div className="flex-1" onClick={() => setMenuAbierto(false)} />
        </div>
      )}

      {/* MODAL CÓDIGO DE ADMINISTRADOR */}
      {pinModalAbierto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <form
            onSubmit={verificarPin}
            className="bg-[#090E1A] border border-white/15 max-w-xs w-full p-6 space-y-4 text-center"
          >
            <div className="w-11 h-11 mx-auto border border-[#C9A66B]/40 flex items-center justify-center text-[#C9A66B]">
              <Lock size={20} />
            </div>
            <div>
              <h3 className="text-2xl font-medium">Acceso a Administrador</h3>
              <p className="text-xs text-[#A3ACBE] mt-1">
                Ingresa tu código para habilitar agregar, editar y eliminar perfumes.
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
              className="w-full p-3 text-center tracking-[0.5em] text-lg font-bold bg-[#070B14] border border-white/20 focus:border-[#C9A66B] text-white outline-none"
            />
            {pinError && <p className="text-xs text-red-400 font-semibold">{pinError}</p>}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPinModalAbierto(false)}
                className="flex-1 py-2.5 border border-white/15 text-xs uppercase tracking-wider text-[#A3ACBE]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 bg-[#C9A66B] text-[#070B14] text-xs font-extrabold uppercase tracking-wider"
              >
                Entrar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* DRAWER BOLSA DE PEDIDO */}
      {bolsaAbierta && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
          <div className="flex-1" onClick={() => setBolsaAbierta(false)} />
          <div className="w-full max-w-md bg-[#090E1A] border-l border-white/10 p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <h2 className="text-xl font-medium">Tu Selección ({totalItemsBolsa})</h2>
              <button type="button" onClick={() => setBolsaAbierta(false)} className="text-white/60 hover:text-white">
                <X size={22} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-3">
              {bolsa.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-[#7D879C] text-sm">
                  <ShoppingBag size={40} strokeWidth={1.2} className="mb-3 opacity-50" />
                  <p>Tu bolsa está vacía.</p>
                  <p className="text-xs mt-1">Selecciona un decant o frasco del catálogo.</p>
                </div>
              ) : (
                bolsa.map((item) => (
                  <div key={item.key} className="flex gap-3 p-3 bg-[#0D1426] border border-white/10">
                    <img src={item.perfume.imagenUrl} alt="" className="w-16 h-20 object-cover bg-black" />
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] uppercase tracking-widest text-[#C9A66B]">{item.perfume.marca}</p>
                      <p className="font-serif-editorial text-lg leading-tight truncate">{item.perfume.nombre}</p>
                      <p className="text-xs text-[#A3ACBE] mt-0.5">
                        {item.presentacion.ml} · ${item.presentacion.precio} c/u
                      </p>

                      <div className="flex items-center justify-between mt-2.5">
                        <div className="inline-flex items-center border border-white/15">
                          <button type="button" onClick={() => cambiarCantidadBolsa(item.key, -1)} className="p-1.5 hover:text-[#C9A66B]">
                            <Minus size={12} />
                          </button>
                          <span className="px-2.5 text-xs font-bold">{item.cantidad}</span>
                          <button type="button" onClick={() => cambiarCantidadBolsa(item.key, 1)} className="p-1.5 hover:text-[#C9A66B]">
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
                ))
              )}
            </div>

            {bolsa.length > 0 && (
              <div className="pt-4 border-t border-white/10 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-xs uppercase tracking-widest text-[#A3ACBE]">Total Estimado</span>
                  <span className="text-2xl font-bold text-[#C9A66B]">${totalBolsaUsd.toFixed(2)} USD</span>
                </div>

                <button
                  type="button"
                  onClick={enviarPedidoWhatsApp}
                  className="w-full py-3.5 bg-[#C9A66B] hover:bg-[#D8B87E] text-[#070B14] font-extrabold text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2 transition-colors"
                >
                  <Send size={15} /> Tramitar por WhatsApp
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL FICHA DETALLADA */}
      {perfumeDetalle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#090E1A] border border-white/15 max-w-2xl w-full max-h-[90vh] overflow-y-auto grid md:grid-cols-2 relative">
            <button
              type="button"
              onClick={() => setPerfumeDetalle(null)}
              className="absolute top-3 right-3 z-10 w-9 h-9 bg-[#070B14]/80 border border-white/15 flex items-center justify-center text-white hover:text-[#C9A66B]"
            >
              <X size={18} />
            </button>

            <div className="bg-[#10182C] aspect-square md:aspect-auto">
              <img src={perfumeDetalle.imagenUrl} alt={perfumeDetalle.nombre} className="w-full h-full object-cover" />
            </div>

            <div className="p-6 flex flex-col justify-between space-y-5">
              <div>
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#C9A66B] font-bold">
                  {perfumeDetalle.marca} · {perfumeDetalle.genero}
                </p>
                <h2 className="text-3xl font-medium mt-1">{perfumeDetalle.nombre}</h2>
                <p className="text-xs text-[#A3ACBE] mt-2 leading-relaxed">{perfumeDetalle.descripcion}</p>

                <div className="mt-4 pt-4 border-t border-white/10 space-y-2 text-xs">
                  <div>
                    <span className="text-[#C9A66B] font-bold uppercase tracking-wider">Salida: </span>
                    <span className="text-[#D4D8E2]">{(perfumeDetalle.notasSalida || []).join(', ')}</span>
                  </div>
                  <div>
                    <span className="text-[#C9A66B] font-bold uppercase tracking-wider">Corazón: </span>
                    <span className="text-[#D4D8E2]">{(perfumeDetalle.notasCorazon || []).join(', ')}</span>
                  </div>
                  <div>
                    <span className="text-[#C9A66B] font-bold uppercase tracking-wider">Fondo: </span>
                    <span className="text-[#D4D8E2]">{(perfumeDetalle.notasFondo || []).join(', ')}</span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between text-xs text-[#A3ACBE]">
                  <span>
                    Duración: <b className="text-white">{perfumeDetalle.duracionHoras}</b>
                  </span>
                  <div className="flex items-center gap-1">
                    <span>Estela:</span>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <span
                        key={n}
                        className={`w-2.5 h-2.5 ${n <= perfumeDetalle.intensidad ? 'bg-[#C9A66B]' : 'bg-white/15'}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="mt-5">
                  <p className="text-[11px] uppercase tracking-widest text-[#A3ACBE] mb-2">Elige presentación</p>
                  <div className="grid grid-cols-2 gap-2">
                    {(perfumeDetalle.presentaciones || []).map((pr) => (
                      <button
                        key={pr.ml}
                        type="button"
                        onClick={() => setPresSeleccionada(pr)}
                        className={`p-2.5 border text-left transition-colors ${
                          presSeleccionada?.ml === pr.ml
                            ? 'border-[#C9A66B] bg-[#C9A66B]/15 text-white'
                            : 'border-white/15 text-[#A3ACBE] hover:border-white/40'
                        }`}
                      >
                        <div className="text-xs font-bold">{pr.ml}</div>
                        <div className="text-sm font-extrabold text-[#C9A66B]">${pr.precio}</div>
                      </button>
                    ))}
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
                  className="w-full py-3.5 bg-[#C9A66B] hover:bg-[#D8B87E] text-[#070B14] font-extrabold text-xs uppercase tracking-[0.2em] transition-colors"
                >
                  Añadir · ${presSeleccionada.precio}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* PANEL ADMINISTRADOR COMPLETO */}
      {panelAdminAbierto && esAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#090E1A] border border-white/15 max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h2 className="text-2xl font-medium">
                  {editandoId ? 'Editar Perfume' : 'Panel de Administrador'}
                </h2>
                <p className="text-xs text-[#A3ACBE]">
                  Agrega, modifica o elimina fragancias del catálogo por URL.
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

            <form onSubmit={guardarPerfumeAdmin} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#A3ACBE] mb-1">Marca</label>
                  <input
                    required
                    placeholder="Ej. LATTAFA"
                    value={formMarca}
                    onChange={(e) => setFormMarca(e.target.value)}
                    className="w-full p-2.5 bg-[#070B14] border border-white/15 text-white outline-none focus:border-[#C9A66B]"
                  />
                </div>
                <div>
                  <label className="block text-[#A3ACBE] mb-1">Nombre del Perfume *</label>
                  <input
                    required
                    placeholder="Ej. Asad Zanzibar"
                    value={formNombre}
                    onChange={(e) => setFormNombre(e.target.value)}
                    className="w-full p-2.5 bg-[#070B14] border border-white/15 text-white outline-none focus:border-[#C9A66B]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#A3ACBE] mb-1">URL de la Imagen *</label>
                <input
                  required
                  type="url"
                  placeholder="https://..."
                  value={formImagenUrl}
                  onChange={(e) => setFormImagenUrl(e.target.value)}
                  className="w-full p-2.5 bg-[#070B14] border border-white/15 text-white outline-none focus:border-[#C9A66B]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#A3ACBE] mb-1">Familia Olfativa</label>
                  <select
                    value={formFamilia}
                    onChange={(e) => setFormFamilia(e.target.value as Perfume['familia'])}
                    className="w-full p-2.5 bg-[#070B14] border border-white/15 text-white outline-none focus:border-[#C9A66B]"
                  >
                    {FAMILIAS.map((f) => (
                      <option key={f.nombre} value={f.nombre}>
                        {f.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[#A3ACBE] mb-1">Género</label>
                  <select
                    value={formGenero}
                    onChange={(e) => setFormGenero(e.target.value as Perfume['genero'])}
                    className="w-full p-2.5 bg-[#070B14] border border-white/15 text-white outline-none focus:border-[#C9A66B]"
                  >
                    <option value="Hombre">Hombre</option>
                    <option value="Mujer">Mujer</option>
                    <option value="Unisex">Unisex</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[#A3ACBE] mb-1">Notas principales (separadas por · )</label>
                <input
                  placeholder="Ej. Vainilla · Coco · Incienso"
                  value={formSubtitulo}
                  onChange={(e) => setFormSubtitulo(e.target.value)}
                  className="w-full p-2.5 bg-[#070B14] border border-white/15 text-white outline-none focus:border-[#C9A66B]"
                />
              </div>

              <div>
                <label className="block text-[#A3ACBE] mb-1">Descripción breve (opcional)</label>
                <input
                  placeholder="Ej. Aroma dulce e intenso ideal para noches..."
                  value={formDescripcion}
                  onChange={(e) => setFormDescripcion(e.target.value)}
                  className="w-full p-2.5 bg-[#070B14] border border-white/15 text-white outline-none focus:border-[#C9A66B]"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[#A3ACBE] mb-1">Precio 5 ML ($)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={formPrecio5}
                    onChange={(e) => setFormPrecio5(e.target.value)}
                    className="w-full p-2.5 bg-[#070B14] border border-white/15 text-white outline-none focus:border-[#C9A66B]"
                  />
                </div>
                <div>
                  <label className="block text-[#A3ACBE] mb-1">Precio 10 ML ($)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={formPrecio10}
                    onChange={(e) => setFormPrecio10(e.target.value)}
                    className="w-full p-2.5 bg-[#070B14] border border-white/15 text-white outline-none focus:border-[#C9A66B]"
                  />
                </div>
                <div>
                  <label className="block text-[#A3ACBE] mb-1">Frasco Sellado ($)</label>
                  <input
                    type="number"
                    step="1"
                    placeholder="Opcional"
                    value={formPrecioBotella}
                    onChange={(e) => setFormPrecioBotella(e.target.value)}
                    className="w-full p-2.5 bg-[#070B14] border border-white/15 text-white outline-none focus:border-[#C9A66B]"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                {editandoId && (
                  <button
                    type="button"
                    onClick={limpiarFormularioAdmin}
                    className="px-4 py-3 border border-white/20 text-[#A3ACBE] hover:text-white uppercase font-bold tracking-wider"
                  >
                    Cancelar Edición
                  </button>
                )}
                <button
                  type="submit"
                  disabled={guardandoAdmin}
                  className="flex-1 py-3 bg-[#C9A66B] hover:bg-[#D8B87E] text-[#070B14] font-extrabold uppercase tracking-widest"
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
              <label className="flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-[#C9A66B] font-bold">
                <ImageIcon size={13} /> URL Imagen de Fondo de Portada
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={heroBgUrl}
                  onChange={(e) => setHeroBgUrl(e.target.value)}
                  className="flex-1 p-2 bg-[#070B14] border border-white/15 text-white outline-none focus:border-[#C9A66B]"
                />
                <button
                  type="button"
                  onClick={() => actualizarFondoHero(heroBgUrl)}
                  className="px-3 bg-white/10 hover:bg-[#C9A66B] hover:text-[#070B14] font-bold uppercase tracking-wider transition-colors"
                >
                  Aplicar
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10">
              <p className="text-[11px] uppercase tracking-widest text-[#A3ACBE] mb-2">
                Perfumes en catálogo ({catalogo.length})
              </p>
              <div className="max-h-48 overflow-y-auto space-y-1.5">
                {catalogo.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between text-xs bg-[#070B14] px-3 py-2 border border-white/10"
                  >
                    <span className="truncate">
                      <b className="text-[#C9A66B]">{p.marca}</b> · {p.nombre}
                    </span>
                    <div className="flex items-center gap-2 ml-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => iniciarEdicionPerfume(p)}
                        className="text-[#C9A66B] hover:text-white"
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