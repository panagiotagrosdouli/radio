import Link from "next/link";
import { ArrowUpRight, Headphones, Radio } from "lucide-react";
import { RadioPlayer } from "@/components/radio-player";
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
          <div className="modern-player" id="live"><RadioPlayer /><div style={{marginTop:"1rem", padding:"1rem", background:"#181922", borderRadius:"16px", color:"#fff"}}><p style={{margin:"0 0 .65rem", fontSize:".8rem", fontWeight:700}}>Direct live player · Zeno FM</p><audio controls preload="none" src="https://stream.zeno.fm/0eptqs75m5zuv" style={{width:"100%", display:"block"}} aria-label="Radio Live direct audio"><a href="https://stream.zeno.fm/0eptqs75m5zuv">Listen directly</a></audio></div></div>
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
