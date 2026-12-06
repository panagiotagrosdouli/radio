import Link from "next/link";
import { ArrowUpRight, Headphones, Radio } from "lucide-react";
import { RadioLiveMark } from "@/components/radio-live-mark";
import { ShowSchedule } from "@/components/show-schedule";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { sitePath } from "@/lib/site-path";

export const dynamic = "force-static";

export default function Home() {
  return (
    <main className="site-shell radio-station-site modern-home" id="top">
      <SiteHeader />
      <div className="home-content modern-content">
        <section className="modern-hero" aria-labelledby="page-title">
          <div className="modern-intro">
            <p className="modern-kicker"><span /> INDEPENDENT ONLINE RADIO</p>
            <h1 id="page-title">Life sounds<br /> <em>better live.</em></h1>
            <p>Music without boundaries. Your daily soundtrack, broadcasting from Athens to wherever you are.</p>
            <a className="modern-jump" href="#live"><Headphones aria-hidden="true" /> Tune in <ArrowUpRight aria-hidden="true" /></a>
            <div className="modern-location"><Radio aria-hidden="true" /> ATHENS, GR <span> / </span> ONLINE 24/7</div>
          </div>
          <div className="modern-player" id="live">
            <section aria-labelledby="native-station-title" style={{background:"#11121b",border:"1px solid #ffffff25",borderRadius:"24px",padding:"clamp(1rem,3vw,1.6rem)",minWidth:0}}>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:".5rem",marginBottom:"1rem",fontSize:".72rem",fontWeight:700,color:"#c9ff5b"}}><span>● LIVE RADIO</span><span style={{color:"#b4b5c5"}}>ATHENS · 24/7</span></div>
              <div style={{display:"grid",placeItems:"center",minHeight:"clamp(140px,22vw,220px)",borderRadius:"16px",background:"repeating-radial-gradient(circle at center,transparent 0 18px,#ffffff20 19px 20px,transparent 21px 28px),linear-gradient(135deg,#302355,#754bb0,#263d55)"}}>
                <div style={{display:"grid",placeItems:"center",width:"88px",height:"88px",borderRadius:"50%",background:"#c9ff5b",color:"#15151b"}}><span style={{display:"block",width:"48px",height:"48px"}}><RadioLiveMark /></span></div>
              </div>
              <div style={{margin:"1.25rem 0",width:"100%"}}>
                <p style={{color:"#a99aff",fontSize:".72rem",fontWeight:800,letterSpacing:".12em",margin:"0 0 .4rem"}}>YOUR LIVE SIGNAL</p>
                <h2 id="native-station-title" style={{fontSize:"clamp(1.8rem,4vw,2.5rem)",fontWeight:800,color:"#fff",margin:0,lineHeight:1.15}}>Radio Live</h2>
                <p style={{color:"#b4b5c5",margin:".5rem 0 0",lineHeight:1.5}}>Press play to listen live from Athens.</p>
              </div>
              <audio controls preload="none" src="https://stream.zeno.fm/0eptqs75m5zuv" style={{width:"100%",display:"block",colorScheme:"dark"}} aria-label="Radio Live direct audio"><a href="https://stream.zeno.fm/0eptqs75m5zuv">Listen directly</a></audio>
              <a href="https://stream.zeno.fm/0eptqs75m5zuv" target="_blank" rel="noopener noreferrer" style={{display:"inline-block",marginTop:"1rem",fontSize:".78rem",color:"#bdb9e1",textDecoration:"underline"}}>Open direct audio stream ↗</a>
            </section>
          </div>
        </section>
        <div className="modern-band"><span>THE SOUND OF YOUR DAY</span><span>ATHENS · WORLDWIDE</span><span>ALWAYS IN TUNE</span></div>
        <ShowSchedule />
        <section className="modern-discover">
          <div><p className="modern-kicker">MORE THAN A FREQUENCY</p><h2>Stay in the loop.</h2><p>Discover the station and explore the world of music.</p></div>
          <Link href={sitePath("/news/")}>The Sound Desk <ArrowUpRight aria-hidden="true" /></Link>
          <Link href={sitePath("/about/")}>About Radio Live <ArrowUpRight aria-hidden="true" /></Link>
        </section>
      </div>
      <SiteFooter />
    </main>
  );
}
