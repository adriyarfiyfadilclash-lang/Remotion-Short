// Pintu masuk terpisah untuk video cerita, supaya video jantung tidak ikut terganggu.
import React from "react";
import { Composition, registerRoot } from "remotion";
import { TOTAL_CAHAYA, UjiCahaya } from "./UjiCahaya";
import { DorongMobil } from "./KlipDorongMobil";
import { TOTAL_DORONG } from "./dorongMobil";
import { DuniaSandal } from "./KlipSandal";
import { SandalAkhir } from "./SandalAkhir";
import { totalCerita } from "./sandalCerita";
import { DuniaPantai } from "./KlipPantai";
import { PantaiAkhir } from "./PantaiAkhir";
import { totalCerita as totalPantai } from "./pantaiCerita";
import { ContohDunia } from "./ContohDunia";
import { KlipMangga } from "./KlipMangga";
import { TOTAL_MANGGA } from "./mangga";
import { UjiLatar } from "./UjiLatar";
import { ADEGAN_UJI, UjiSandal } from "./UjiSandal";
import { TOTAL_UJI, UjiGaya } from "./UjiGaya";

registerRoot(() => (
  <>
    <Composition id="UjiGaya" component={UjiGaya} width={1080} height={1920} fps={30} durationInFrames={TOTAL_UJI} defaultProps={{ suara: false }} />
    <Composition id="UjiCahaya" component={UjiCahaya} width={1080} height={1920} fps={30} durationInFrames={TOTAL_CAHAYA} />
    <Composition id="DorongMobil" component={DorongMobil} width={1080} height={1920} fps={30} durationInFrames={TOTAL_DORONG} />
    <Composition id="Mangga" component={KlipMangga} width={1080} height={1920} fps={30} durationInFrames={TOTAL_MANGGA} />
    <Composition id="DuniaSandal" component={DuniaSandal} width={720} height={1280} fps={30} durationInFrames={totalCerita()} />
    <Composition id="SandalAkhir" component={SandalAkhir} width={1080} height={1920} fps={30} durationInFrames={totalCerita()} />
    <Composition id="DuniaPantai" component={DuniaPantai} width={720} height={1280} fps={30} durationInFrames={totalPantai()} />
    <Composition id="PantaiAkhir" component={PantaiAkhir} width={1080} height={1920} fps={30} durationInFrames={totalPantai()} />
    <Composition id="ContohDunia" component={ContohDunia} width={1080} height={1920} fps={30} durationInFrames={4} />
    <Composition id="UjiSandal" component={UjiSandal} width={1080} height={1920} fps={30} durationInFrames={ADEGAN_UJI.length} />
    {(["pagi", "sore", "malam"] as const).map((latar) => (
      <Composition key={latar} id={`Latar-${latar}`} component={UjiLatar} width={1080} height={1920} fps={30} durationInFrames={90} defaultProps={{ latar }} />
    ))}
  </>
));
