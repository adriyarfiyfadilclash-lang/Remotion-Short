// Pintu masuk terpisah untuk video cerita, supaya video jantung tidak ikut terganggu.
import React from "react";
import { Composition, registerRoot } from "remotion";
import { TOTAL_CAHAYA, UjiCahaya } from "./UjiCahaya";
import { TOTAL_UJI, UjiGaya } from "./UjiGaya";

registerRoot(() => (
  <>
    <Composition id="UjiGaya" component={UjiGaya} width={1080} height={1920} fps={30} durationInFrames={TOTAL_UJI} defaultProps={{ suara: false }} />
    <Composition id="UjiCahaya" component={UjiCahaya} width={1080} height={1920} fps={30} durationInFrames={TOTAL_CAHAYA} />
  </>
));
