export interface Presentacion {
  ml: string
  precio: number
  disponible: boolean
}

export interface Perfume {
  id: string
  marca: string
  nombre: string
  familia: 'Cítrica' | 'Floral' | 'Amaderada' | 'Aromática' | 'Dulce'
  genero: 'Hombre' | 'Mujer' | 'Unisex'
  imagenUrl: string
  galeriaUrls?: string[]
  subtituloNotas: string
  descripcion: string
  notasSalida: string[]
  notasCorazon: string[]
  notasFondo: string[]
  intensidad: number
  duracionHoras: string
  presentaciones: Presentacion[]
  destacado?: boolean
}

export const PERFUMES_INICIALES: Perfume[] = [
  {
    id: 'sauvage-elixir',
    marca: 'DIOR',
    nombre: 'Sauvage Elixir',
    familia: 'Aromática',
    genero: 'Hombre',
    imagenUrl: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=800&q=80',
    subtituloNotas: 'Canela · Lavanda · Sándalo · Regaliz',
    descripcion: 'Una concentración extraordinaria donde la frescura especiada se funde con maderas licorosas de estela magnética.',
    notasSalida: ['Canela', 'Nuez Moscada', 'Cardamomo', 'Toronja'],
    notasCorazon: ['Lavanda Francesa'],
    notasFondo: ['Regaliz', 'Sándalo', 'Ámbar', 'Pachulí'],
    intensidad: 5,
    duracionHoras: '12+ horas',
    destacado: true,
    presentaciones: [
      { ml: '5 ML', precio: 8, disponible: true },
      { ml: '10 ML', precio: 15, disponible: true },
      { ml: '60 ML Sellado', precio: 145, disponible: true },
    ],
  },
  {
    id: 'bois-imperial',
    marca: 'ESSENTIAL PARFUMS',
    nombre: 'Bois Impérial',
    familia: 'Amaderada',
    genero: 'Unisex',
    imagenUrl: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80',
    subtituloNotas: 'Albahaca Tailandesa · Akigalawood · Vetiver',
    descripcion: 'Minimalismo amaderado de alto rendimiento creado por Quentin Bisch. Limpio, mineral y adictivo.',
    notasSalida: ['Albahaca Tailandesa', 'Pimienta Timut'],
    notasCorazon: ['Vetiver de Haití', 'Petalia'],
    notasFondo: ['Akigalawood', 'Ambrofix'],
    intensidad: 5,
    duracionHoras: '10+ horas',
    destacado: true,
    presentaciones: [
      { ml: '5 ML', precio: 7, disponible: true },
      { ml: '10 ML', precio: 13, disponible: true },
      { ml: '100 ML Sellado', precio: 115, disponible: true },
    ],
  },
  {
    id: 'bianco-latte',
    marca: 'GIARDINI DI TOSCANA',
    nombre: 'Bianco Latte',
    familia: 'Dulce',
    genero: 'Unisex',
    imagenUrl: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=800&q=80',
    subtituloNotas: 'Caramelo · Vainilla · Miel · Cumarina',
    descripcion: 'Un abrazo envolvente de vainilla cremosa y caramelo tostado que deja una estela dulce inolvidable.',
    notasSalida: ['Caramelo'],
    notasCorazon: ['Miel', 'Cumarina'],
    notasFondo: ['Vainilla', 'Almizcle Blanco'],
    intensidad: 5,
    duracionHoras: '12+ horas',
    presentaciones: [
      { ml: '5 ML', precio: 8, disponible: true },
      { ml: '10 ML', precio: 15, disponible: true },
    ],
  },
  {
    id: 'ysl-y-edp',
    marca: 'YVES SAINT LAURENT',
    nombre: 'Y Eau de Parfum',
    familia: 'Cítrica',
    genero: 'Hombre',
    imagenUrl: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=800&q=80',
    subtituloNotas: 'Manzana Verde · Salvia · Haba Tonka',
    descripcion: 'Versatilidad pura: salida vibrante de manzana y bergamota sobre un fondo amaderado y pulcro.',
    notasSalida: ['Manzana', 'Jengibre', 'Bergamota'],
    notasCorazon: ['Salvia', 'Bayas de Enebro', 'Geranio'],
    notasFondo: ['Amberwood', 'Haba Tonka', 'Cedro'],
    intensidad: 4,
    duracionHoras: '8-9 horas',
    presentaciones: [
      { ml: '5 ML', precio: 6, disponible: true },
      { ml: '10 ML', precio: 11, disponible: true },
      { ml: '100 ML Sellado', precio: 118, disponible: true },
    ],
  },
  {
    id: 'lattafa-yara',
    marca: 'LATTAFA',
    nombre: 'Yara Pink',
    familia: 'Floral',
    genero: 'Mujer',
    imagenUrl: 'https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?auto=format&fit=crop&w=800&q=80',
    subtituloNotas: 'Orquídea · Frutas Tropicales · Vainilla Batida',
    descripcion: 'Femenina, cremosa y delicada con un toque tropical atalcado ideal para el día a día.',
    notasSalida: ['Orquídea', 'Heliotropo', 'Mandarina'],
    notasCorazon: ['Acorde Gourmand', 'Frutas Tropicales'],
    notasFondo: ['Vainilla', 'Almizcle', 'Sándalo'],
    intensidad: 4,
    duracionHoras: '7-8 horas',
    presentaciones: [
      { ml: '5 ML', precio: 3, disponible: true },
      { ml: '10 ML', precio: 5, disponible: true },
      { ml: '100 ML Sellado', precio: 38, disponible: true },
    ],
  },
  {
    id: 'khamrah-dukhan',
    marca: 'LATTAFA',
    nombre: 'Khamrah',
    familia: 'Dulce',
    genero: 'Unisex',
    imagenUrl: 'https://images.unsplash.com/photo-1615634260167-c8cdede054de?auto=format&fit=crop&w=800&q=80',
    subtituloNotas: 'Canela · Dátiles · Praliné · Mirra',
    descripcion: 'Especias cálidas, dátiles dulces y praliné sobre maderas resinosas con proyección monumental.',
    notasSalida: ['Canela', 'Nuez Moscada', 'Bergamota'],
    notasCorazon: ['Dátiles', 'Praliné', 'Nardos'],
    notasFondo: ['Vainilla', 'Haba Tonka', 'Mirra', 'Benjuí'],
    intensidad: 5,
    duracionHoras: '10+ horas',
    presentaciones: [
      { ml: '5 ML', precio: 4, disponible: true },
      { ml: '10 ML', precio: 7, disponible: true },
      { ml: '100 ML Sellado', precio: 42, disponible: true },
    ],
  },
]