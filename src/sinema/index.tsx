import { ContohLatar } from "./ContohLatar";
import { ContohHidup, totalHidup } from "./ContohHidup";
import { KlipGerak } from "./KlipGerak";
import { ContohLemari, totalLemari } from "./ContohLemari";
import { totalCerita as totalGerak } from "./gerakCerita";
import { ContohDermaga } from "./ContohDermaga";
import { DuniaMonyet } from "./KlipMonyet";
import { MonyetAkhir } from "./MonyetAkhir";
import { totalCerita as totalMonyet } from "./monyetCerita";
import { DuniaMacet } from "./KlipMacet";
import { MacetAkhir } from "./MacetAkhir";
import { totalCerita as totalMacet } from "./macetCerita";
import { DuniaKaporit } from "./KlipKaporit";
import { KaporitAkhir } from "./KaporitAkhir";
import { totalCerita as totalKaporit } from "./kaporitCerita";
import { DuniaPetir } from "./KlipPetir";
import { PetirAkhir } from "./PetirAkhir";
import { totalCerita as totalPetir } from "./petirCerita";
import { DuniaPesawat } from "./KlipPesawat";
import { PesawatAkhir } from "./PesawatAkhir";
import { totalCerita as totalPesawat } from "./pesawatCerita";
import { DuniaSalju } from "./KlipSalju";
import { SaljuAkhir } from "./SaljuAkhir";
import { totalCerita as totalSalju } from "./saljuCerita";
import { DuniaWajan } from "./KlipWajan";
import { WajanAkhir } from "./WajanAkhir";
import { totalCerita as totalWajan } from "./wajanCerita";
import { DuniaLebah } from "./KlipLebah";
import { LebahAkhir } from "./LebahAkhir";
import { totalCerita as totalLebah } from "./lebahCerita";
import { DuniaRel } from "./KlipRel";
import { RelAkhir } from "./RelAkhir";
import { totalCerita as totalRel } from "./relCerita";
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
import { TrukAkhir } from "./TrukAkhir";
import { HajatAkhir } from "./HajatAkhir";
import { DuniaTruk } from "./KlipTruk";
import { DuniaHajat } from "./KlipHajat";
import { totalCerita as totalHajat } from "./hajatCerita";
import { totalCerita as totalTruk } from "./trukCerita";
import { DuniaKabel } from "./KlipKabel";
import { KabelAkhir } from "./KabelAkhir";
import { totalCerita as totalKabel } from "./kabelCerita";
import { DuniaSmong } from "./KlipSmong";
import { SmongAkhir } from "./SmongAkhir";
import { totalCerita as totalSmong } from "./smongCerita";
import { DuniaKucing } from "./KlipKucing";
import { KucingAkhir } from "./KucingAkhir";
import { totalCerita as totalKucing } from "./kucingCerita";
import { AnginAkhir, DuniaAngin } from "./KlipAngin";
import { totalCerita as totalAngin } from "./anginCerita";
import { DuniaSatpam, SatpamAkhir } from "./KlipSatpam";
import { totalCerita as totalSatpam } from "./satpamCerita";
import { DuniaKos, KosAkhir } from "./KlipKos";
import { totalCerita as totalKos } from "./kosCerita";
import { DuniaSumur, SumurAkhir } from "./KlipSumur";
import { totalCerita as totalSumur } from "./sumurCerita";
import { DuniaWarung, WarungAkhir } from "./KlipWarung";
import { totalCerita as totalWarung } from "./warungCerita";
import { KondanganAkhir, DuniaKondangan } from "./KlipKondangan";
import { totalCerita as totalKondangan } from "./kondanganCerita";
import { KetukanAkhir, DuniaKetukan } from "./KlipKetukan";
import { totalCerita as totalKetukan } from "./ketukanCerita";
import { BintangAkhir, DuniaBintang } from "./KlipBintang";
import { DuniaPiring, PiringAkhir } from "./KlipPiring";
import { totalCerita as totalPiring } from "./piringCerita";
import { DuniaBotak, BotakAkhir } from "./KlipBotak";
import { totalCerita as totalBotak } from "./botakCerita";
import { DuniaKepala, KepalaAkhir } from "./KlipKepala";
import { totalCerita as totalKepala } from "./kepalaCerita";
import { DuniaNomor, NomorAkhir } from "./KlipNomor";
import { totalCerita as totalNomor } from "./nomorCerita";
import { DuniaJoget, JogetAkhir } from "./KlipJoget";
import { totalCerita as totalJoget } from "./jogetCerita";
import { DuniaSendok, SendokAkhir } from "./KlipSendok";
import { totalCerita as totalSendok } from "./sendokCerita";
import { totalCerita as totalBintang } from "./bintangCerita";
import { DendaAkhir, DuniaDenda } from "./KlipDenda";
import { totalCerita as totalDenda } from "./dendaCerita";
import { AntreanAkhir, DuniaAntrean } from "./KlipAntrean";
import { totalCerita as totalAntrean } from "./antreanCerita";
import { ContohDunia } from "./ContohDunia";
import { KlipMangga } from "./KlipMangga";
import { TOTAL_MANGGA } from "./mangga";
import { LembarLemari, LembarTokoh } from "./LembarTokoh";
import { LembarTinta } from "../tokoh3d/LembarTinta";
import { ContohTinta, SUDUT_TINTA } from "./ContohTinta";
import { LembarPemeran } from "./stik3d/LembarPemeran";
import { LembarBaju, LembarPemeran5, LembarPemeran6 } from "./stik3d/LembarBaju";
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
    <Composition id="DuniaTruk" component={DuniaTruk} width={720} height={1280} fps={30} durationInFrames={totalTruk()} />
    <Composition id="TrukAkhir" component={TrukAkhir} width={1080} height={1920} fps={30} durationInFrames={totalTruk()} />
    <Composition id="DuniaHajat" component={DuniaHajat} width={720} height={1280} fps={30} durationInFrames={totalHajat()} />
    <Composition id="HajatAkhir" component={HajatAkhir} width={1080} height={1920} fps={30} durationInFrames={totalHajat()} />
    <Composition id="DuniaKabel" component={DuniaKabel} width={720} height={1280} fps={30} durationInFrames={totalKabel()} />
    <Composition id="KabelAkhir" component={KabelAkhir} width={1080} height={1920} fps={30} durationInFrames={totalKabel()} />
    <Composition id="DuniaSmong" component={DuniaSmong} width={720} height={1280} fps={30} durationInFrames={totalSmong()} />
    <Composition id="SmongAkhir" component={SmongAkhir} width={1080} height={1920} fps={30} durationInFrames={totalSmong()} />
    <Composition id="DuniaKucing" component={DuniaKucing} width={720} height={1280} fps={30} durationInFrames={totalKucing()} />
    <Composition id="KucingAkhir" component={KucingAkhir} width={1080} height={1920} fps={30} durationInFrames={totalKucing()} />
    <Composition id="DuniaAngin" component={DuniaAngin} width={864} height={1536} fps={30} durationInFrames={totalAngin()} />
    <Composition id="AnginAkhir" component={AnginAkhir} width={1080} height={1920} fps={30} durationInFrames={totalAngin()} />
    <Composition id="DuniaSatpam" component={DuniaSatpam} width={720} height={1280} fps={30} durationInFrames={totalSatpam()} />
    <Composition id="SatpamAkhir" component={SatpamAkhir} width={1080} height={1920} fps={30} durationInFrames={totalSatpam()} />
    <Composition id="DuniaKos" component={DuniaKos} width={720} height={1280} fps={30} durationInFrames={totalKos()} />
    <Composition id="KosAkhir" component={KosAkhir} width={1080} height={1920} fps={30} durationInFrames={totalKos()} />
    <Composition id="DuniaSumur" component={DuniaSumur} width={720} height={1280} fps={30} durationInFrames={totalSumur()} />
    <Composition id="SumurAkhir" component={SumurAkhir} width={1080} height={1920} fps={30} durationInFrames={totalSumur()} />
    <Composition id="DuniaWarung" component={DuniaWarung} width={720} height={1280} fps={30} durationInFrames={totalWarung()} />
    <Composition id="WarungAkhir" component={WarungAkhir} width={1080} height={1920} fps={30} durationInFrames={totalWarung()} />
    <Composition id="DuniaKondangan" component={DuniaKondangan} width={720} height={1280} fps={30} durationInFrames={totalKondangan()} />
    <Composition id="KondanganAkhir" component={KondanganAkhir} width={1080} height={1920} fps={30} durationInFrames={totalKondangan()} />
    <Composition id="DuniaKetukan" component={DuniaKetukan} width={720} height={1280} fps={30} durationInFrames={totalKetukan()} />
    <Composition id="KetukanAkhir" component={KetukanAkhir} width={1080} height={1920} fps={30} durationInFrames={totalKetukan()} />
    <Composition id="DuniaPiring" component={DuniaPiring} width={720} height={1280} fps={30} durationInFrames={totalPiring()} />
    <Composition id="PiringAkhir" component={PiringAkhir} width={1080} height={1920} fps={30} durationInFrames={totalPiring()} />
    <Composition id="DuniaNomor" component={DuniaNomor} width={720} height={1280} fps={30} durationInFrames={totalNomor()} />
    <Composition id="NomorAkhir" component={NomorAkhir} width={1080} height={1920} fps={30} durationInFrames={totalNomor()} />
    <Composition id="DuniaKepala" component={DuniaKepala} width={720} height={1280} fps={30} durationInFrames={totalKepala()} />
    <Composition id="KepalaAkhir" component={KepalaAkhir} width={1080} height={1920} fps={30} durationInFrames={totalKepala()} />
    <Composition id="DuniaBotak" component={DuniaBotak} width={720} height={1280} fps={30} durationInFrames={totalBotak()} />
    <Composition id="BotakAkhir" component={BotakAkhir} width={1080} height={1920} fps={30} durationInFrames={totalBotak()} />
    <Composition id="DuniaJoget" component={DuniaJoget} width={720} height={1280} fps={30} durationInFrames={totalJoget()} />
    <Composition id="JogetAkhir" component={JogetAkhir} width={1080} height={1920} fps={30} durationInFrames={totalJoget()} />
    <Composition id="DuniaSendok" component={DuniaSendok} width={720} height={1280} fps={30} durationInFrames={totalSendok()} />
    <Composition id="SendokAkhir" component={SendokAkhir} width={1080} height={1920} fps={30} durationInFrames={totalSendok()} />
    <Composition id="DuniaBintang" component={DuniaBintang} width={720} height={1280} fps={30} durationInFrames={totalBintang()} />
    <Composition id="BintangAkhir" component={BintangAkhir} width={1080} height={1920} fps={30} durationInFrames={totalBintang()} />
    <Composition id="DuniaDenda" component={DuniaDenda} width={720} height={1280} fps={30} durationInFrames={totalDenda()} />
    <Composition id="DendaAkhir" component={DendaAkhir} width={1080} height={1920} fps={30} durationInFrames={totalDenda()} />
    <Composition id="DuniaAntrean" component={DuniaAntrean} width={720} height={1280} fps={30} durationInFrames={totalAntrean()} />
    <Composition id="AntreanAkhir" component={AntreanAkhir} width={1080} height={1920} fps={30} durationInFrames={totalAntrean()} />
    <Composition id="DuniaRel" component={DuniaRel} width={720} height={1280} fps={30} durationInFrames={totalRel()} />
    <Composition id="RelAkhir" component={RelAkhir} width={1080} height={1920} fps={30} durationInFrames={totalRel()} />
    <Composition id="DuniaLebah" component={DuniaLebah} width={720} height={1280} fps={30} durationInFrames={totalLebah()} />
    <Composition id="LebahAkhir" component={LebahAkhir} width={1080} height={1920} fps={30} durationInFrames={totalLebah()} />
    <Composition id="DuniaSalju" component={DuniaSalju} width={720} height={1280} fps={30} durationInFrames={totalSalju()} />
    <Composition id="SaljuAkhir" component={SaljuAkhir} width={1080} height={1920} fps={30} durationInFrames={totalSalju()} />
    <Composition id="DuniaPesawat" component={DuniaPesawat} width={720} height={1280} fps={30} durationInFrames={totalPesawat()} />
    <Composition id="PesawatAkhir" component={PesawatAkhir} width={1080} height={1920} fps={30} durationInFrames={totalPesawat()} />
    <Composition id="DuniaMonyet" component={DuniaMonyet} width={720} height={1280} fps={30} durationInFrames={totalMonyet()} />
    <Composition id="MonyetAkhir" component={MonyetAkhir} width={1080} height={1920} fps={30} durationInFrames={totalMonyet()} />
    <Composition id="DuniaMacet" component={DuniaMacet} width={720} height={1280} fps={30} durationInFrames={totalMacet()} />
    <Composition id="MacetAkhir" component={MacetAkhir} width={1080} height={1920} fps={30} durationInFrames={totalMacet()} />
    <Composition id="DuniaKaporit" component={DuniaKaporit} width={720} height={1280} fps={30} durationInFrames={totalKaporit()} />
    <Composition id="KaporitAkhir" component={KaporitAkhir} width={1080} height={1920} fps={30} durationInFrames={totalKaporit()} />
    <Composition id="DuniaPetir" component={DuniaPetir} width={720} height={1280} fps={30} durationInFrames={totalPetir()} />
    <Composition id="PetirAkhir" component={PetirAkhir} width={1080} height={1920} fps={30} durationInFrames={totalPetir()} />
    <Composition id="ContohLatar" component={ContohLatar} width={1080} height={1920} fps={30} durationInFrames={90} />
    <Composition id="ContohDermaga" component={ContohDermaga} width={1080} height={1920} fps={30} durationInFrames={90} />
    <Composition id="ContohHidup" component={ContohHidup} width={1080} height={1920} fps={30} durationInFrames={totalHidup()} />
    <Composition id="ContohGerak" component={KlipGerak} width={1080} height={1920} fps={30} durationInFrames={totalGerak()} />
    <Composition id="DuniaWajan" component={DuniaWajan} width={720} height={1280} fps={30} durationInFrames={totalWajan()} />
    <Composition id="WajanAkhir" component={WajanAkhir} width={1080} height={1920} fps={30} durationInFrames={totalWajan()} />
    <Composition id="LembarTokoh" component={LembarTokoh} width={1840} height={1480} fps={30} durationInFrames={1} />
    <Composition id="ContohLemari" component={ContohLemari} width={1080} height={1920} fps={30} durationInFrames={totalLemari()} />
    <Composition id="LembarLemari" component={LembarLemari} width={2080} height={1200} fps={30} durationInFrames={6} />
    <Composition id="LembarPemeran" component={LembarPemeran} width={1600} height={1120} fps={30} durationInFrames={17} />
    <Composition id="LembarBaju" component={LembarBaju} width={1080} height={1350} fps={30} durationInFrames={3} />
    <Composition id="LembarPemeran5" component={LembarPemeran5} width={1200} height={1800} fps={30} durationInFrames={3} />
    <Composition id="LembarPemeran6" component={LembarPemeran6} width={1200} height={1800} fps={30} durationInFrames={9} />
    <Composition id="LembarTinta" component={LembarTinta} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="ContohTinta" component={ContohTinta} width={1080} height={1920} fps={30} durationInFrames={SUDUT_TINTA.length * 10} />
    <Composition id="ContohDunia" component={ContohDunia} width={1600} height={1400} fps={30} durationInFrames={4} />
    <Composition id="UjiSandal" component={UjiSandal} width={1080} height={1920} fps={30} durationInFrames={ADEGAN_UJI.length} />
    {(["pagi", "sore", "malam"] as const).map((latar) => (
      <Composition key={latar} id={`Latar-${latar}`} component={UjiLatar} width={1080} height={1920} fps={30} durationInFrames={90} defaultProps={{ latar }} />
    ))}
  </>
));
