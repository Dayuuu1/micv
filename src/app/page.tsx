import {
  ArrowRight,
  Check,
  Clock3,
  FileDown,
  Layers3,
  Link2,
  Palette,
  ShieldCheck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import heroImg from "@/assets/images/hero.jpg";
import interviewImg from "@/assets/images/interview.jpg";
import profDiseno from "@/assets/images/prof-diseno.jpg";
import profGastronomia from "@/assets/images/prof-gastronomia.jpg";
import profIngenieria from "@/assets/images/prof-ingenieria.jpg";
import profMedicina from "@/assets/images/prof-medicina.jpg";
import profNegocios from "@/assets/images/prof-negocios.jpg";
import profTecnologia from "@/assets/images/prof-tecnologia.jpg";
import workspaceImg from "@/assets/images/workspace.jpg";
import { TemplateThumb } from "@/components/preview/TemplateThumb";
import { Logo } from "@/components/ui";
import { TEMPLATE_META } from "@/resume/templates/meta";

const FEATURES = [
  {
    icon: FileDown,
    title: "PDF de calidad profesional",
    text: "Texto real y seleccionable, fuentes incrustadas y enlaces que funcionan. Listo para enviar o imprimir.",
  },
  {
    icon: Palette,
    title: "Personalización total",
    text: "Colores, 17 tipografías, tamaños, márgenes, estilo de títulos, forma de la foto y mucho más.",
  },
  {
    icon: Clock3,
    title: "Siempre actualizado",
    text: "Tus CV quedan guardados. Vuelve cuando quieras para añadir nuevas experiencias y logros.",
  },
  {
    icon: Layers3,
    title: "Varios CV a medida",
    text: "Duplica un CV para adaptarlo a cada oferta sin empezar de cero.",
  },
  {
    icon: Link2,
    title: "Comparte con un enlace",
    text: "Publica tu CV en una página web privada y compártela con reclutadores.",
  },
  {
    icon: ShieldCheck,
    title: "Compatible con ATS",
    text: "Incluye una plantilla optimizada para los sistemas de selección automáticos.",
  },
];

const PROFESSIONS = [
  { img: profMedicina, name: "Salud", template: "Clásico", alt: "Doctora sonriente con un estetoscopio" },
  { img: profIngenieria, name: "Ingeniería", template: "Ejecutivo", alt: "Ingeniera con chaleco reflectante" },
  { img: profTecnologia, name: "Tecnología", template: "Minimal", alt: "Programador trabajando frente a su computadora" },
  { img: profGastronomia, name: "Gastronomía", template: "Horizonte", alt: "Chef sonriente con un plato de pasta" },
  { img: profDiseno, name: "Diseño", template: "Aurora", alt: "Diseñadora eligiendo bocetos en su taller" },
  { img: profNegocios, name: "Negocios", template: "Elegante", alt: "Mujer de negocios sonriendo en una oficina" },
];

const STEPS = [
  ["Crea tu cuenta", "Regístrate gratis con tu correo. Tus datos quedan guardados de forma segura."],
  ["Completa y personaliza", "Añade tu experiencia, formación y habilidades. Elige plantilla, colores y fuentes."],
  ["Descarga o comparte", "Obtén un PDF impecable o comparte tu CV con un enlace. Actualízalo cuando quieras."],
];

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      {/* Navegación */}
      <header className="sticky top-0 z-30 border-b border-line/70 bg-paper/85 backdrop-blur">
        <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Link href="/" aria-label="MiCV, inicio">
            <Logo />
          </Link>
          <div className="hidden items-center gap-8 text-sm text-stone-600 md:flex">
            <a href="#plantillas" className="hover:text-ink">Plantillas</a>
            <a href="#profesiones" className="hover:text-ink">Profesiones</a>
            <a href="#funciones" className="hover:text-ink">Funciones</a>
            <a href="#como-funciona" className="hover:text-ink">Cómo funciona</a>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/login" className="rounded-lg px-3 py-2 text-sm font-medium text-ink-soft hover:bg-stone-100">
              Iniciar sesión
            </Link>
            <Link
              href="/registro"
              className="rounded-lg bg-ink px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-ink-soft"
            >
              Crear mi CV
            </Link>
          </div>
        </nav>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60rem_30rem_at_85%_-10%,#efe5d4_0%,transparent_60%)]" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 pt-16 pb-20 lg:grid-cols-[1.05fr_1fr] lg:pt-20">
            <div>
              <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-white/70 px-3 py-1 text-xs font-medium tracking-wide text-gold-dark uppercase">
                Constructor de currículums
              </p>
              <h1 className="font-display text-[44px] leading-[1.05] font-semibold tracking-tight text-ink sm:text-6xl">
                Tu trayectoria, presentada con <em className="font-medium text-gold">elegancia</em>.
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-stone-600">
                Crea un currículum profesional en minutos, personalízalo hasta el último detalle y descárgalo en PDF.
                Tu información queda guardada para que lo actualices cuando tu carrera avance.
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Link
                  href="/registro"
                  className="group inline-flex h-12 items-center gap-2 rounded-xl bg-ink px-6 text-[15px] font-medium text-white shadow-lift hover:bg-ink-soft"
                >
                  Empezar gratis
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <a
                  href="#plantillas"
                  className="inline-flex h-12 items-center rounded-xl border border-line bg-white px-6 text-[15px] font-medium text-ink hover:bg-stone-50"
                >
                  Ver plantillas
                </a>
              </div>
              <ul className="mt-9 flex flex-wrap gap-x-6 gap-y-2 text-sm text-stone-600">
                {["7 plantillas profesionales", "Vista previa en tiempo real", "Sin marcas de agua"].map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <Check className="size-4 text-gold" /> {t}
                  </li>
                ))}
              </ul>
            </div>

            {/* Composición: foto + CV flotante + etiquetas */}
            <div className="relative mx-auto aspect-[25/27] w-full max-w-[500px]">
              <div aria-hidden className="absolute top-[6%] -right-3 h-[78%] w-[74%] rounded-[32px] bg-gold-soft sm:-right-5" />
              <div className="absolute top-0 right-0 w-[80%] overflow-hidden rounded-[28px] shadow-lift ring-1 ring-black/5">
                <Image
                  src={heroImg}
                  alt="Profesional sonriendo mientras trabaja en su portátil"
                  placeholder="blur"
                  loading="eager"
                  fetchPriority="high"
                  sizes="(min-width: 1024px) 400px, 80vw"
                  className="h-auto w-full"
                />
              </div>
              <div className="absolute bottom-[1%] left-[1%] w-[46%] -rotate-6 overflow-hidden rounded-md shadow-lift ring-1 ring-black/5">
                <TemplateThumb template="elegante" />
              </div>
              <div className="absolute top-[7%] left-0 flex items-center gap-3 rounded-2xl bg-white/95 py-2.5 pr-4 pl-2.5 shadow-lift ring-1 ring-black/5 backdrop-blur">
                <span className="grid size-9 place-items-center rounded-xl bg-gold-soft text-gold-dark">
                  <FileDown className="size-4" />
                </span>
                <span className="leading-tight">
                  <span className="block text-sm font-semibold text-ink">PDF profesional</span>
                  <span className="block text-xs text-stone-500">Listo en segundos</span>
                </span>
              </div>
              <div className="absolute right-[4%] bottom-[14%] flex items-center gap-2 rounded-full bg-ink/95 px-4 py-2 text-xs font-medium text-white shadow-lift">
                <Check className="size-3.5 text-gold" /> Guardado automático
              </div>
            </div>
          </div>
        </section>

        {/* Plantillas */}
        <section id="plantillas" className="scroll-mt-20 border-y border-line bg-cream py-20">
          <div className="mx-auto max-w-6xl px-5">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="font-display text-4xl font-semibold tracking-tight">Plantillas diseñadas con criterio</h2>
              <p className="mt-4 text-stone-600">
                Cada plantilla cuida la tipografía, el espaciado y la jerarquía. Cambia entre ellas en cualquier momento
                sin perder tu contenido.
              </p>
            </div>
            <div className="mt-14 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
              {TEMPLATE_META.map((t) => (
                <div key={t.id} className="group">
                  <div className="overflow-hidden rounded-lg shadow-soft ring-1 ring-black/5 transition duration-300 group-hover:-translate-y-1 group-hover:shadow-lift">
                    <TemplateThumb template={t.id} />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold">{t.name}</h3>
                  <p className="mt-1 text-sm leading-snug text-stone-500">{t.description}</p>
                </div>
              ))}
              <div className="flex flex-col items-start justify-center rounded-lg border border-dashed border-gold/50 bg-gold-soft/40 p-6">
                <p className="font-display text-xl font-semibold">Hazla tuya</p>
                <p className="mt-2 text-sm text-stone-600">
                  Combina cualquier plantilla con tus colores, fuentes y estilos favoritos.
                </p>
                <Link href="/registro" className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-dark hover:underline">
                  Empezar ahora <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Profesiones */}
        <section id="profesiones" className="scroll-mt-20 py-20">
          <div className="mx-auto max-w-6xl px-5">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-[0.18em] text-gold-dark uppercase">Para cada trayectoria</p>
                <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight">Un CV a la altura de tu profesión</h2>
                <p className="mt-4 text-stone-600">
                  De la consulta médica a la cocina, de la obra al estudio de diseño: elige el estilo que mejor cuenta tu
                  historia, sea cual sea tu campo.
                </p>
              </div>
              <Link
                href="/registro"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold-dark hover:underline"
              >
                Crear el mío <ArrowRight className="size-4" />
              </Link>
            </div>
            <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {PROFESSIONS.map((p) => (
                <figure key={p.name} className="group relative aspect-[3/4] overflow-hidden rounded-2xl bg-stone-200 shadow-soft">
                  <Image
                    src={p.img}
                    alt={p.alt}
                    fill
                    placeholder="blur"
                    sizes="(min-width: 1024px) 180px, (min-width: 640px) 33vw, 50vw"
                    className="object-cover transition duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-ink/85 via-ink/10 to-transparent" />
                  <figcaption className="absolute inset-x-0 bottom-0 p-4 text-white">
                    <p className="font-display text-lg font-semibold">{p.name}</p>
                    <p className="mt-0.5 text-xs text-white/75">Plantilla {p.template}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* Funciones */}
        <section id="funciones" className="scroll-mt-20 border-t border-line bg-cream py-20">
          <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 lg:grid-cols-[0.85fr_1.15fr]">
            <div className="relative mx-auto w-full max-w-md lg:max-w-none">
              <div className="overflow-hidden rounded-[28px] shadow-lift ring-1 ring-black/5">
                <Image
                  src={interviewImg}
                  alt="Candidata estrechando la mano de su entrevistador tras una entrevista de trabajo"
                  placeholder="blur"
                  sizes="(min-width: 1024px) 440px, (min-width: 640px) 448px, 100vw"
                  className="aspect-[4/5] w-full object-cover"
                />
              </div>
              <div className="absolute -bottom-6 left-5 max-w-[280px] rounded-2xl bg-white p-5 shadow-lift ring-1 ring-black/5 sm:-right-6 sm:left-auto">
                <p className="font-display text-lg leading-snug text-ink italic">
                  “La primera impresión empieza antes de la entrevista.”
                </p>
              </div>
            </div>
            <div>
              <h2 className="font-display text-4xl font-semibold tracking-tight">Todo lo que necesitas, nada que sobre</h2>
              <p className="mt-4 text-stone-600">
                Herramientas pensadas para que tu CV destaque por su contenido y por su forma.
              </p>
              <div className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2">
                {FEATURES.map((f) => (
                  <div key={f.title} className="flex gap-4">
                    <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-white text-gold-dark shadow-soft ring-1 ring-black/5">
                      <f.icon className="size-5" />
                    </div>
                    <div>
                      <h3 className="text-[16px] font-semibold">{f.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{f.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Cómo funciona */}
        <section id="como-funciona" className="relative scroll-mt-20 overflow-hidden bg-ink py-24 text-white">
          <Image src={workspaceImg} alt="" fill placeholder="blur" sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-linear-to-r from-ink via-ink/90 to-ink/70" />
          <div className="relative mx-auto max-w-6xl px-5">
            <p className="text-xs font-semibold tracking-[0.18em] text-gold uppercase">Cómo funciona</p>
            <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight">Tres pasos y listo</h2>
            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {STEPS.map(([title, text], i) => (
                <div key={title} className="rounded-2xl border border-white/10 bg-white/[0.06] p-7 backdrop-blur-sm">
                  <span className="font-display text-5xl font-semibold text-gold italic">0{i + 1}</span>
                  <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/75">{text}</p>
                </div>
              ))}
            </div>
            <Link
              href="/registro"
              className="mt-12 inline-flex h-12 items-center gap-2 rounded-xl bg-gold px-6 font-medium text-white hover:bg-gold-dark"
            >
              Crear mi currículum <ArrowRight className="size-4" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-paper">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 py-8 text-sm text-stone-500 sm:flex-row">
          <Logo />
          <p className="text-center">Hecho para que tu talento se vea tan bien como es.</p>
          <p className="text-xs text-stone-400">
            Fotografías:{" "}
            <a href="https://www.pexels.com" target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:text-stone-600 hover:underline">
              Pexels
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
