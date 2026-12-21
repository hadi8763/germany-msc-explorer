import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Program } from "./model";
import cities from "../data/cities.json" with { type: "json" };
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
    for (const [city, [, lat, lon]] of Object.entries(cities)) {
      const list = rows.filter((p) => p.city === city);
      if (!list.length) continue;
      const div = document.createElement("div");
      for (const p of list) {
        const el = document.createElement("button");
        el.innerText = p.name + " · " + p.university;
        el.onclick = () => show(p);
        div.append(el);
      }
      L.circleMarker([Number(lat), Number(lon)], {
        radius: 7 + Math.sqrt(list.length) * 2,
        color: "white",
        weight: 2,
        fillColor: "#087365",
        fillOpacity: 1,
      })
        .addTo(map)
        .bindTooltip(city + " · " + list.length)
        .bindPopup(div, { maxHeight: 260 });
    }
    return () => {
      map.remove();
    };
  }, [rows, show]);
  return <div className="map" ref={ref} />;
}
