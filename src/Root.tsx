import React from "react";
import { Composition, Still } from "remotion";
import { Video } from "./Video";
import data from "./data.json";
import episode1 from "./serial/episode1.json";
import episode2 from "./serial/episode2.json";
import episode3 from "./serial/episode3.json";
import episode4 from "./serial/episode4.json";
import episode5 from "./serial/episode5.json";
import episode6 from "./serial/episode6.json";
import { Episode, SerialEpisode, durasiEpisode } from "./serial/Serial";
import { PosterSerial } from "./serial/Poster";

const FPS = data.fps;
const total = data.adegan.reduce((a, s) => a + Math.round(s.detik * FPS), 0);
const ep1 = episode1 as Episode;
const ep2 = episode2 as unknown as Episode;
const ep3 = episode3 as unknown as Episode;
const ep4 = episode4 as unknown as Episode;
const ep5 = episode5 as unknown as Episode;
const ep6 = episode6 as unknown as Episode;

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="Video1"
      component={Video}
      width={data.lebar}
      height={data.tinggi}
      fps={FPS}
      durationInFrames={total}
    />
    {/* Serial animasi blok: Kota Zombie */}
    <Composition
      id="Serial-Part1"
      component={SerialEpisode}
      defaultProps={{ ep: ep1 }}
      width={ep1.lebar}
      height={ep1.tinggi}
      fps={ep1.fps}
      durationInFrames={durasiEpisode(ep1)}
    />
    <Still id="Poster-Part1" component={PosterSerial} defaultProps={{ ep: ep1 }} width={ep1.lebar} height={ep1.tinggi} />
    <Composition
      id="Serial-Part2"
      component={SerialEpisode}
      defaultProps={{ ep: ep2 }}
      width={ep2.lebar}
      height={ep2.tinggi}
      fps={ep2.fps}
      durationInFrames={durasiEpisode(ep2)}
    />
    <Still id="Poster-Part2" component={PosterSerial} defaultProps={{ ep: ep2 }} width={ep2.lebar} height={ep2.tinggi} />
    <Composition
      id="Serial-Part3"
      component={SerialEpisode}
      defaultProps={{ ep: ep3 }}
      width={ep3.lebar}
      height={ep3.tinggi}
      fps={ep3.fps}
      durationInFrames={durasiEpisode(ep3)}
    />
    <Still id="Poster-Part3" component={PosterSerial} defaultProps={{ ep: ep3 }} width={ep3.lebar} height={ep3.tinggi} />
    <Composition
      id="Serial-Part4"
      component={SerialEpisode}
      defaultProps={{ ep: ep4 }}
      width={ep4.lebar}
      height={ep4.tinggi}
      fps={ep4.fps}
      durationInFrames={durasiEpisode(ep4)}
    />
    <Composition
      id="Serial-Part5"
      component={SerialEpisode}
      defaultProps={{ ep: ep5 }}
      width={ep5.lebar}
      height={ep5.tinggi}
      fps={ep5.fps}
      durationInFrames={durasiEpisode(ep5)}
    />
    <Composition
      id="Serial-Part6"
      component={SerialEpisode}
      defaultProps={{ ep: ep6 }}
      width={ep6.lebar}
      height={ep6.tinggi}
      fps={ep6.fps}
      durationInFrames={durasiEpisode(ep6)}
    />
  </>
);
