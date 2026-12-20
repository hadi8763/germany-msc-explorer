import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Program } from "./model";
const coords: Record<string, [number, number]> = {
  Darmstadt: [49.87, 8.65],
  Schmalkalden: [50.72, 10.45],
  Koblenz: [50.36, 7.59],
  Rostock: [54.09, 12.14],
  "Kamp-Lintfort": [51.5, 6.55],
  Mannheim: [49.49, 8.47],
  Augsburg: [48.37, 10.89],
  Dresden: [51.05, 13.74],
  Münster: [51.96, 7.63],
  Würzburg: [49.79, 9.93],
  Kassel: [51.31, 9.48],
  Cottbus: [51.76, 14.33],
  "Erlangen / Nuremberg": [49.59, 11.01],
  Saarbrücken: [49.23, 7],
  Hildesheim: [52.15, 9.95],
  Passau: [48.57, 13.46],
  Bochum: [51.48, 7.22],
  Hamburg: [53.55, 10],
  Berlin: [52.52, 13.4],
  Bonn: [50.74, 7.1],
  Weimar: [50.98, 11.33],
  Fulda: [50.55, 9.68],
  Lübeck: [53.87, 10.69],
  Lüneburg: [53.25, 10.41],
  Giessen: [50.58, 8.68],
  Dortmund: [51.51, 7.46],
  Ilmenau: [50.69, 10.91],
  Mittweida: [50.99, 12.98],
  Göttingen: [51.54, 9.93],
  Konstanz: [47.66, 9.17],
  Kaiserslautern: [49.44, 7.77],
  Braunschweig: [52.27, 10.53],
  Wuppertal: [51.26, 7.15],
  "Sankt Augustin": [50.77, 7.19],
};
export default function MapPane({
  rows,
  show,
}: {
  rows: Program[];
  show: (p: Program) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let map = L.map(ref.current!).setView([51, 10.35], 6);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 16,
      attribution:
        '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);
    for (const [city, xy] of Object.entries(coords)) {
      const list = rows.filter((p) => p.city === city);
      if (!list.length) continue;
      const div = document.createElement("div");
      for (const p of list) {
        const el = document.createElement("button");
        el.innerText = p.name + " · " + p.university;
        el.onclick = () => show(p);
        div.append(el);
      }
      L.circleMarker(xy, {
        radius: 7 + list.length,
        color: "white",
        weight: 2,
        fillColor: "#087365",
        fillOpacity: 1,
      })
        .addTo(map)
        .bindTooltip(city + " · " + list.length)
        .bindPopup(div);
    }
    return () => {
      map.remove();
    };
  }, [rows, show]);
  return <div className="map" ref={ref} />;
}
