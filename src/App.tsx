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
  Link as LinkIcon,
  SlidersHorizontal,
  Check,
} from 'lucide-react'
import { PERFUMES_INICIALES, type Perfume, type Presentacion } from './data/perfumes'

interface ItemBolsa {
  key: string
  perfume: Perfume
  presentacion: Presentacion
  cantidad: number
}

const WHATSAPP_NUMERO = '584142381017'
const FIREBASE_CATALOGO_URL = 'https://perfumesvip-3a1d1-default-rtdb.firebaseio.com/mythos_catalogo.json'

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

export default function App() {
  const [catalogo, setCatalogo] = useState<Perfume[]>(PERFUMES_INICIALES)
  const [busqueda, setBusqueda] = useState('')
  const [familiaActiva, setFamiliaActiva] = useState<string>('Todas')
  const [generoActivo, setGeneroActivo] = useState<string>('Todos')

  const [menuAbierto, setMenuAbierto] = useState(false)
  const [bolsaAbierta, setBolsaAbierta] = useState(false)
  const [buscadorAbierto, setBuscadorAbierto] = useState(false)
  const [perfumeDetalle, setPerfumeDetalle] = useState<Perfume | null>(null)
  const [presSeleccionada, setPresSeleccionada] = useState<Presentacion | null>(null)
  const [faqAbierto, setFaqAbierto] = useState<number | null>(0)

  const [fasePiramide, setFasePiramide] = useState<'salida' | 'corazon' | 'fondo'>('salida')

  const [bolsa, setBolsa] = useState<ItemBolsa[]>([])
  const [toast, setToast] = useState('')

  const [adminAbierto, setAdminAbierto] = useState(false)
  const [nuevoMarca, setNuevoMarca] = useState('')
  const [nuevoNombre, setNuevoNombre] = useState('')
  const [nuevoFamilia, setNuevoFamilia] = useState<Perfume['familia']>('Amaderada')
  const [nuevoGenero, setNuevoGenero] = useState<Perfume['genero']>('Unisex')
  const [nuevoImagenUrl, setNuevoImagenUrl] = useState('')
  const [nuevoSubtitulo, setNuevoSubtitulo] = useState('')
  const [nuevoPrecio5, setNuevoPrecio5] = useState('5')
  const [nuevoPrecio10, setNuevoPrecio10] = useState('9')
  const [nuevoPrecioBotella, setNuevoPrecioBotella] = useState('')
  const [guardandoAdmin, setGuardandoAdmin] = useState(false)

  useEffect(() => {
    fetch(FIREBASE_CATALOGO_URL)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setCatalogo(data)
        } else if (data && typeof data === 'object') {
          const lista = Object.values(data) as Perfume[]
          if (lista.length > 0) setCatalogo(lista)
        }
      })
      .catch(() => {
        const local = localStorage.getItem('mythos_catalogo_v1')
        if (local) setCatalogo(JSON.parse(local))
      })
  }, [])

  const mostrarToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    return catalogo.filter((p) => {
      if (familiaActiva !== 'Todas' && p.familia !== familiaActiva) return false
      if (generoActivo !== 'Todos' && p.genero !== generoActivo) return false
      if (!q) return true
      return [p.nombre, p.marca, p.subtituloNotas, p.familia, ...p.notasSalida, ...p.notasCorazon, ...p.notasFondo]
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
    setPerfumeDetalle(p)
    setPresSeleccionada(p.presentaciones[0] ?? null)
  }

  const guardarNuevoPerfumeUrl = async (e: FormEvent) => {
    e.preventDefault()
    if (!nuevoNombre.trim() || !nuevoImagenUrl.trim()) return

    const presentaciones: Presentacion[] = []
    if (Number(nuevoPrecio5) > 0) presentaciones.push({ ml: '5 ML', precio: Number(nuevoPrecio5), disponible: true })
    if (Number(nuevoPrecio10) > 0) presentaciones.push({ ml: '10 ML', precio: Number(nuevoPrecio10), disponible: true })
    if (Number(nuevoPrecioBotella) > 0)
      presentaciones.push({ ml: '100 ML Sellado', precio: Number(nuevoPrecioBotella), disponible: true })

    const nuevo: Perfume = {
      id: `${nuevoNombre.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`,
      marca: nuevoMarca.trim().toUpperCase() || 'NICHO',
      nombre: nuevoNombre.trim(),
      familia: nuevoFamilia,
      genero: nuevoGenero,
      imagenUrl: nuevoImagenUrl.trim(),
      subtituloNotas: nuevoSubtitulo.trim() || 'Notas seleccionadas · Alta fijación',
      descripcion: `Fragancia ${nuevoFamilia.toLowerCase()} de proyección envolvente disponible en decants y presentación completa.`,
      notasSalida: nuevoSubtitulo
        .split('·')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 2),
      notasCorazon: ['Acorde Aromático', 'Esencia Pura'],
      notasFondo: ['Ámbar', 'Almizcle', 'Maderas Nobles'],
      intensidad: 4,
      duracionHoras: '8-10 horas',
      presentaciones: presentaciones.length > 0 ? presentaciones : [{ ml: '5 ML', precio: 5, disponible: true }],
    }

    const actualizado = [nuevo, ...catalogo]
    setGuardandoAdmin(true)
    setCatalogo(actualizado)
    localStorage.setItem('mythos_catalogo_v1', JSON.stringify(actualizado))

    try {
      await fetch(FIREBASE_CATALOGO_URL, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(actualizado),
      })
    } catch {
      // Ya quedó guardado localmente
    }

    setGuardandoAdmin(false)
    setNuevoMarca('')
    setNuevoNombre('')
    setNuevoImagenUrl('')
    setNuevoSubtitulo('')
    setNuevoPrecioBotella('')
    setAdminAbierto(false)
    mostrarToast('Perfume añadido por URL al catálogo')
  }

  const eliminarPerfume = async (id: string) => {
    const actualizado = catalogo.filter((p) => p.id !== id)
    setCatalogo(actualizado)
    localStorage.setItem('mythos_catalogo_v1', JSON.stringify(actualizado))
    try {
      await fetch(FIREBASE_CATALOGO_URL, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(actualizado),
      })
    } catch {
      // Silencioso
    }
    mostrarToast('Perfume eliminado')
  }

  return (
    <div className="min-h-screen bg-[#070B14] text-[#F4F1EA]">
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[80] flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#C9A66B] text-[#070B14] text-xs font-bold shadow-2xl">
          <Check size={15} />
          <span>{toast}</span>
        </div>
      )}

      {/* NAVBAR */}
      <header className="sticky top-0 z-40 bg-[#070B14]/85 backdrop-blur-md border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <button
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
              onClick={() => setBuscadorAbierto((v) => !v)}
              aria-label="Buscar"
              className="w-10 h-10 flex items-center justify-center border border-white/15 hover:border-[#C9A66B] text-[#F4F1EA] hover:text-[#C9A66B] transition-colors"
            >
              <Search size={18} strokeWidth={1.6} />
            </button>

            <button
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

      {/* HERO EDITORIAL */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(201,166,107,0.16),transparent_60%)] pointer-events-none" />
        <div className="max-w-6xl mx-auto px-4 py-12 md:py-20 grid md:grid-cols-2 gap-10 items-center">
          <div className="space-y-5">
            <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.25em] text-[#C9A66B] font-semibold">
              <Sparkles size={13} /> Alta Perfumería & Decants Originales
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl leading-[1.08] font-medium text-[#F4F1EA]">
              El perfume como <span className="italic text-[#C9A66B]">firma personal</span> antes de decir una palabra.
            </h1>
            <p className="text-sm sm:text-base text-[#A3ACBE] max-w-md leading-relaxed">
              Explora fragancias árabes, diseñador y nicho en presentaciones de 5 ML, 10 ML y frascos sellados. Extraídos directamente de botellas originales.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="#catalogo"
                className="px-6 py-3.5 bg-[#C9A66B] hover:bg-[#D8B87E] text-[#070B14] text-xs font-extrabold uppercase tracking-[0.2em] transition-colors"
              >
                Explorar Catálogo
              </a>
              <a
                href="#familias"
                className="px-6 py-3.5 border border-white/20 hover:border-[#C9A66B] text-[#F4F1EA] text-xs font-bold uppercase tracking-[0.2em] transition-colors"
              >
                Familias Olfativas
              </a>
            </div>
          </div>

          <div className="relative flex justify-center">
            <div className="w-64 sm:w-80 aspect-[4/5] relative overflow-hidden border border-[#C9A66B]/30 bg-[#0D1526] shadow-2xl animate-float">
              <img
                src={catalogo[0]?.imagenUrl}
                alt={catalogo[0]?.nombre}
                className="w-full h-full object-cover opacity-90"
              />
              <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#070B14] via-[#070B14]/80 to-transparent">
                <p className="text-[10px] tracking-[0.22em] text-[#C9A66B] uppercase">{catalogo[0]?.marca}</p>
                <p className="font-serif-editorial text-xl text-white">{catalogo[0]?.nombre}</p>
              </div>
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
              const presBase = p.presentaciones[0]
              return (
                <article
                  key={p.id}
                  className="group border-r border-b border-white/10 bg-[#090E1A] flex flex-col justify-between transition-colors hover:bg-[#0D1426]"
                >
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

                      {p.presentaciones.length > 1 && (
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
                    {p.presentaciones.slice(0, 2).map((pr) => (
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
                <button onClick={() => setMenuAbierto(false)} className="text-white/60 hover:text-white">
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
                onClick={() => {
                  setMenuAbierto(false)
                  setAdminAbierto(true)
                }}
                className="w-full py-2.5 px-3 border border-[#C9A66B]/40 text-[#C9A66B] hover:bg-[#C9A66B] hover:text-[#070B14] text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
              >
                <LinkIcon size={14} /> Agregar Perfume por URL
              </button>
            </div>
          </div>
          <div className="flex-1" onClick={() => setMenuAbierto(false)} />
        </div>
      )}

      {/* DRAWER BOLSA DE PEDIDO */}
      {bolsaAbierta && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
          <div className="flex-1" onClick={() => setBolsaAbierta(false)} />
          <div className="w-full max-w-md bg-[#090E1A] border-l border-white/10 p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <h2 className="text-xl font-medium">Tu Selección ({totalItemsBolsa})</h2>
              <button onClick={() => setBolsaAbierta(false)} className="text-white/60 hover:text-white">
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
                          <button onClick={() => cambiarCantidadBolsa(item.key, -1)} className="p-1.5 hover:text-[#C9A66B]">
                            <Minus size={12} />
                          </button>
                          <span className="px-2.5 text-xs font-bold">{item.cantidad}</span>
                          <button onClick={() => cambiarCantidadBolsa(item.key, 1)} className="p-1.5 hover:text-[#C9A66B]">
                            <Plus size={12} />
                          </button>
                        </div>

                        <button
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
                    <span className="text-[#D4D8E2]">{perfumeDetalle.notasSalida.join(', ')}</span>
                  </div>
                  <div>
                    <span className="text-[#C9A66B] font-bold uppercase tracking-wider">Corazón: </span>
                    <span className="text-[#D4D8E2]">{perfumeDetalle.notasCorazon.join(', ')}</span>
                  </div>
                  <div>
                    <span className="text-[#C9A66B] font-bold uppercase tracking-wider">Fondo: </span>
                    <span className="text-[#D4D8E2]">{perfumeDetalle.notasFondo.join(', ')}</span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between text-xs text-[#A3ACBE]">
                  <span>Duración: <b className="text-white">{perfumeDetalle.duracionHoras}</b></span>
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
                    {perfumeDetalle.presentaciones.map((pr) => (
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

      {/* MODAL ADMIN POR URL */}
      {adminAbierto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#090E1A] border border-white/15 max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h2 className="text-2xl font-medium">Gestión por URL</h2>
                <p className="text-xs text-[#A3ACBE]">Pega el enlace de la imagen sin ocupar espacio en base de datos.</p>
              </div>
              <button onClick={() => setAdminAbierto(false)} className="text-white/60 hover:text-white">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={guardarNuevoPerfumeUrl} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#A3ACBE] mb-1">Marca</label>
                  <input
                    required
                    placeholder="Ej. LATTAFA"
                    value={nuevoMarca}
                    onChange={(e) => setNuevoMarca(e.target.value)}
                    className="w-full p-2.5 bg-[#070B14] border border-white/15 text-white outline-none focus:border-[#C9A66B]"
                  />
                </div>
                <div>
                  <label className="block text-[#A3ACBE] mb-1">Nombre del Perfume *</label>
                  <input
                    required
                    placeholder="Ej. Asad Zanzibar"
                    value={nuevoNombre}
                    onChange={(e) => setNuevoNombre(e.target.value)}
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
                  value={nuevoImagenUrl}
                  onChange={(e) => setNuevoImagenUrl(e.target.value)}
                  className="w-full p-2.5 bg-[#070B14] border border-white/15 text-white outline-none focus:border-[#C9A66B]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#A3ACBE] mb-1">Familia Olfativa</label>
                  <select
                    value={nuevoFamilia}
                    onChange={(e) => setNuevoFamilia(e.target.value as Perfume['familia'])}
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
                    value={nuevoGenero}
                    onChange={(e) => setNuevoGenero(e.target.value as Perfume['genero'])}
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
                  value={nuevoSubtitulo}
                  onChange={(e) => setNuevoSubtitulo(e.target.value)}
                  className="w-full p-2.5 bg-[#070B14] border border-white/15 text-white outline-none focus:border-[#C9A66B]"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[#A3ACBE] mb-1">Precio 5 ML ($)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={nuevoPrecio5}
                    onChange={(e) => setNuevoPrecio5(e.target.value)}
                    className="w-full p-2.5 bg-[#070B14] border border-white/15 text-white outline-none focus:border-[#C9A66B]"
                  />
                </div>
                <div>
                  <label className="block text-[#A3ACBE] mb-1">Precio 10 ML ($)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={nuevoPrecio10}
                    onChange={(e) => setNuevoPrecio10(e.target.value)}
                    className="w-full p-2.5 bg-[#070B14] border border-white/15 text-white outline-none focus:border-[#C9A66B]"
                  />
                </div>
                <div>
                  <label className="block text-[#A3ACBE] mb-1">Frasco Sellado ($)</label>
                  <input
                    type="number"
                    step="1"
                    placeholder="Opcional"
                    value={nuevoPrecioBotella}
                    onChange={(e) => setNuevoPrecioBotella(e.target.value)}
                    className="w-full p-2.5 bg-[#070B14] border border-white/15 text-white outline-none focus:border-[#C9A66B]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={guardandoAdmin}
                className="w-full py-3 bg-[#C9A66B] hover:bg-[#D8B87E] text-[#070B14] font-extrabold uppercase tracking-widest mt-2"
              >
                {guardandoAdmin ? 'Guardando...' : 'Publicar Perfume en Catálogo'}
              </button>
            </form>

            <div className="pt-4 border-t border-white/10">
              <p className="text-[11px] uppercase tracking-widest text-[#A3ACBE] mb-2">
                Perfumes publicados ({catalogo.length})
              </p>
              <div className="max-h-40 overflow-y-auto space-y-1.5">
                {catalogo.map((p) => (
                  <div key={p.id} className="flex items-center justify-between text-xs bg-[#070B14] px-3 py-2 border border-white/10">
                    <span className="truncate">
                      <b className="text-[#C9A66B]">{p.marca}</b> · {p.nombre}
                    </span>
                    <button onClick={() => eliminarPerfume(p.id)} className="text-red-400 hover:text-red-300 ml-2">
                      <Trash2 size={14} />
                    </button>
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