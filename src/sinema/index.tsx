// Pintu masuk terpisah untuk video cerita, supaya video jantung tidak ikut terganggu.
import React from "react";
import { Composition, registerRoot } from "remotion";
import { TOTAL_CAHAYA, UjiCahaya } from "./UjiCahaya";
import { DorongMobil } from "./KlipDorongMobil";
import { TOTAL_DORONG } from "./dorongMobil";
import { UjiLatar } from "./UjiLatar";
import { TOTAL_UJI, UjiGaya } from "./UjiGaya";

registerRoot(() => (
  <>
    <Composition id="UjiGaya" component={UjiGaya} width={1080} height={1920} fps={30} durationInFrames={TOTAL_UJI} defaultProps={{ suara: false }} />
    <Composition id="UjiCahaya" component={UjiCahaya} width={1080} height={1920} fps={30} durationInFrames={TOTAL_CAHAYA} />
    <Composition id="DorongMobil" component={DorongMobil} width={1080} height={1920} fps={30} durationInFrames={TOTAL_DORONG} />
    {(["pagi", "sore", "malam"] as const).map((latar) => (
      <Composition key={latar} id={`Latar-${latar}`} component={UjiLatar} width={1080} height={1920} fps={30} durationInFrames={90} defaultProps={{ latar }} />
    ))}
  </>
));
