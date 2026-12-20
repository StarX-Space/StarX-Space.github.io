import { ArrowDown, ArrowUp, ArrowUpRight, Globe2, Link2, Pause, Play } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Horizon, Spacecraft, Threads } from "./Artwork"
import { locales, products, type Locale } from "@/lib/content"

const github = "https://github.com/StarX-Space"
const discuss = github + "/.github/issues/new"
const sections = ["software", "open-source", "company"]

function External({ href, text, primary=false }: {href:string; text:string; primary?:boolean}) {
  return <Button nativeButton={false} render={<a href={href}/>} variant={primary ? "default" : "outline"} size="lg">
    {text}<ArrowUpRight data-icon="inline-end"/>
  </Button>
}

export function Home({ locale }: {locale:Locale}) {
  const t = locales[locale]
  const other = locales[t.other]
  const links = sections.map((id,i) => <a key={id} href={'#'+id}>{t.nav[i]}</a>)
  const brand = <a className="brand" href="#top"><img width="132" height="44" alt="StarX" src="/wordmark.svg"/></a>
  const switcher = <a data-language="" lang={other.language} hrefLang={other.language} href={other.path}><Globe2 aria-hidden="true" size={16}/>{t.switchTo}</a>
  return <>
    <a className="skip" href="#software">{t.skip}</a>
    <main>
      <section className="hero" id="top">
        <Horizon/>
        <header className="wrap">
          {brand}
          <nav aria-label={t.navigation}>{links}</nav>
          <div className="actions">{switcher}<External text="GitHub" href={github}/></div>
        </header>
        <h1>{t.headline.map(line => <span key={line}>{line}</span>)}</h1>
        <a className="explore" href="#software">{t.explore}<ArrowDown size={19}/></a>
        <div className="motion">
          <Button size="icon-lg" id="animate" variant="outline" aria-label={t.pause} data-pause={t.pause} data-resume={t.resume}>
            <Pause data-icon="inline-start"/><Play data-icon="inline-start"/>
          </Button>
        </div>
      </section>
      <section id="software" className="product">
        <div className="wrap split">
          <div>
            <div className="section-title"><h2>{t.products}</h2><Badge variant="secondary">{t.status}</Badge></div>
            {Object.entries(products).map(([slug, product]) => (
              <article key={slug} id={slug}>
                <Separator/>
                <div className="product-title">
                  <h3>
                    <a href={'#' + slug}>{product.name}<Link2 size={16} aria-hidden="true"/></a>
                  </h3>
                  <Badge variant="secondary">{t.status}</Badge>
                </div>
                <p>{product.description[locale]}</p>
              </article>
            ))}
          </div>
          <Spacecraft/>
        </div>
      </section>
      <section id="open-source" className="community">
        <div className="wrap split">
          <Threads/>
          <div>
            <h2>{t.community}</h2>
            <p>{t.invite}</p>
            <div className="actions">
              <External text={t.contribute} href={discuss} primary/>
              <External text={t.source} href={github}/>
            </div>
            <small>{t.caution}</small>
          </div>
        </div>
      </section>
    </main>
    <div className="closing">
      <section className="wrap company" id="company">
        <div><h2>{t.about}</h2><p>{t.mission}</p></div>
        <div><External text={t.contact} href={discuss}/><small>{t.public}</small></div>
      </section>
      <footer className="wrap">
        <Separator/>
        <div className="sitemap">{brand}<nav>{links}<a href={github}>GitHub ↗</a></nav>{switcher}</div>
        <div className="fine">
          <span>© {new Date().getUTCFullYear()} StarX</span>
          <details><summary>{t.credits}</summary>
            <p>{t.graphic} {t.attribution} <a href="https://www.solarsystemscope.com/textures/">Solar System Scope</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>). {t.modifications}</p>
          </details>
          <a href="#top">{t.back} <ArrowUp size={14}/></a>
        </div>
      </footer>
    </div>
  </>
}
