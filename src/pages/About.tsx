import { Astrolabe, Divider, Symbol } from '../components/ornaments/Symbols'
import '../styles/archive.css'

export interface InstallPrompt extends Event {
  prompt: () => Promise<unknown>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export default function About({ install, onInstall }: { install?: InstallPrompt | null; onInstall?: () => void }) {
  return <section className="about-page folio-frame">
    <div className="about-copy">
      <div className="page-heading"><p className="eyebrow">About ARCANA</p><h1>The art of<br/>looking within</h1><p>ARCANA is an illustrated tarot atlas and a private space to give a question your attention.</p></div>
      <h2>How readings work</h2><p>Your question stays in the browser, where ARCANA looks for wording that suggests a way to approach it. You can choose a different approach before drawing. Each reading uses written card meanings, orientations, and spread positions to offer a perspective for symbolic reflection and entertainment.</p>
      <Divider/>
      <h2>Artwork credits</h2><p>Pamela Colman Smith illustrated the Rider–Waite–Smith tarot deck, first published in 1909. ARCANA uses public-domain scans from Wikimedia Commons. Classic retains the historical colors, and Noir adapts the same linework to warm monochrome.</p>
      <ul><li><a href="https://commons.wikimedia.org/wiki/Category:Rider-Waite-Smith_tarot_deck_(Geldard)">Geldard scan collection</a></li><li><a href="https://commons.wikimedia.org/wiki/Category:Rider-Waite-Smith_tarot_deck_(TaionWC)">TaionWC scan collection</a></li><li><a href="https://en.wikisource.org/wiki/The_Pictorial_Key_to_the_Tarot">The Pictorial Key to the Tarot</a></li></ul>
      <Divider/>
      <h2>Your device</h2><p>Your saved readings, notes, and deck preference live in this browser. You can export the journal as JSON from The Journal.</p>
      <p>On supported devices, use your browser’s install or add-to-home-screen command to open ARCANA as an app.</p>
      {install && <button type="button" className="button primary" onClick={onInstall}>Install ARCANA <Symbol name="download" size={16}/></button>}
    </div>
    <div className="about-art"><Astrolabe/></div><span className="folio-corners" aria-hidden="true"/>
  </section>
}
