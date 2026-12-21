"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

type BusinessMapItem = {
  id: string;
  name: string;
  city: string;
  district: string | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  categoryName: string;
};

type LeafletLayer = {
  addTo: (map: LeafletMap | LeafletLayer) => LeafletLayer;
  bindPopup: (content: HTMLElement) => LeafletLayer;
  clearLayers?: () => void;
};

type LeafletMap = {
  setView: (center: [number, number], zoom: number) => LeafletMap;
  fitBounds: (bounds: unknown, options?: { padding?: [number, number]; maxZoom?: number }) => LeafletMap;
  remove: () => void;
  invalidateSize: () => void;
};

type LeafletApi = {
  map: (element: HTMLElement, options?: Record<string, unknown>) => LeafletMap;
  tileLayer: (url: string, options: { attribution: string; maxZoom: number }) => LeafletLayer;
  layerGroup: () => LeafletLayer & { clearLayers: () => void };
  marker: (position: [number, number], options?: { icon?: unknown }) => LeafletLayer;
  divIcon: (options: { className: string; html: string; iconSize: [number, number]; iconAnchor: [number, number] }) => unknown;
  latLngBounds: (points: [number, number][]) => unknown;
  DomUtil: { create: (tagName: string, className?: string) => HTMLElement };
};

declare global {
  interface Window {
    L?: LeafletApi;
  }
}

const LEAFLET_VERSION = "1.9.4";
const LEAFLET_CSS_ID = "yoldas-leaflet-css";
const LEAFLET_SCRIPT_ID = "yoldas-leaflet-script";

function loadLeaflet(): Promise<LeafletApi> {
  if (typeof window !== "undefined" && window.L) return Promise.resolve(window.L);

  return new Promise((resolve, reject) => {
    const existingCss = document.getElementById(LEAFLET_CSS_ID);
    if (!existingCss) {
      const link = document.createElement("link");
      link.id = LEAFLET_CSS_ID;
      link.rel = "stylesheet";
      link.href = `https://cdn.jsdelivr.net/npm/leaflet@${LEAFLET_VERSION}/dist/leaflet.css`;
      link.integrity = "sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=";
      link.crossOrigin = "anonymous";
      document.head.appendChild(link);
    }

    const existingScript = document.getElementById(LEAFLET_SCRIPT_ID) as HTMLScriptElement | null;
    if (existingScript) {
      existingScript.addEventListener("load", () => window.L ? resolve(window.L) : reject(new Error("Harita kütüphanesi yüklenemedi.")), { once: true });
      existingScript.addEventListener("error", () => reject(new Error("Harita kütüphanesi indirilemedi.")), { once: true });
      if (window.L) resolve(window.L);
      return;
    }

    const script = document.createElement("script");
    script.id = LEAFLET_SCRIPT_ID;
    script.src = `https://cdn.jsdelivr.net/npm/leaflet@${LEAFLET_VERSION}/dist/leaflet.js`;
    script.integrity = "sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=";
    script.crossOrigin = "anonymous";
    script.onload = () => window.L ? resolve(window.L) : reject(new Error("Harita kütüphanesi başlatılamadı."));
    script.onerror = () => reject(new Error("Harita kütüphanesi indirilemedi."));
    document.body.appendChild(script);
  });
}

export default function BusinessMap({ businesses }: { businesses: BusinessMapItem[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markerLayerRef = useRef<(LeafletLayer & { clearLayers: () => void }) | null>(null);
  const [mapError, setMapError] = useState("");
  const [mapReady, setMapReady] = useState(false);

  const mappedBusinesses = businesses.filter((business) =>
    typeof business.latitude === "number" &&
    typeof business.longitude === "number" &&
    Number.isFinite(business.latitude) &&
    Number.isFinite(business.longitude) &&
    business.latitude >= -90 && business.latitude <= 90 &&
    business.longitude >= -180 && business.longitude <= 180
  );

  useEffect(() => {
    let cancelled = false;

    async function initializeMap() {
      if (!containerRef.current) return;
      try {
        const L = await loadLeaflet();
        if (cancelled || !containerRef.current) return;

        const map = L.map(containerRef.current, { scrollWheelZoom: false }).setView([39, 35], 6);
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap katkıda bulunanlar</a>',
          maxZoom: 19
        }).addTo(map);

        const markerLayer = L.layerGroup();
        markerLayer.addTo(map);
        mapRef.current = map;
        markerLayerRef.current = markerLayer;
        setMapError("");
        setMapReady(true);
      } catch (error) {
        if (!cancelled) setMapError(error instanceof Error ? error.message : "Harita yüklenirken bir sorun oluştu.");
      }
    }

    void initializeMap();

    return () => {
      cancelled = true;
      markerLayerRef.current = null;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const markerLayer = markerLayerRef.current;
    if (!map || !markerLayer || !window.L) return;

    markerLayer.clearLayers();
    const L = window.L;
    const points: [number, number][] = [];

    mappedBusinesses.forEach((business) => {
      const latitude = business.latitude as number;
      const longitude = business.longitude as number;
      points.push([latitude, longitude]);

      const markerIcon = L.divIcon({
        className: "yoldas-map-marker-wrap",
        html: '<span class="yoldas-map-marker" aria-hidden="true"></span>',
        iconSize: [24, 32],
        iconAnchor: [12, 30]
      });

      const marker = L.marker([latitude, longitude], { icon: markerIcon });
      const popup = L.DomUtil.create("div", "yoldas-map-popup");
      const title = document.createElement("strong");
      title.textContent = business.name;
      const location = document.createElement("p");
      location.textContent = [business.district, business.city].filter(Boolean).join(", ");
      const category = document.createElement("p");
      category.textContent = business.categoryName;
      const link = document.createElement("a");
      link.href = `/isletme-rehberi/${encodeURIComponent(business.id)}`;
      link.textContent = "İşletme detayını gör";
      popup.append(title, location, category, link);
      marker.bindPopup(popup).addTo(markerLayer);
    });

    if (points.length === 1) {
      map.setView(points[0], 13);
    } else if (points.length > 1) {
      map.fitBounds(L.latLngBounds(points), { padding: [28, 28], maxZoom: 13 });
    } else {
      map.setView([39, 35], 6);
    }

    window.setTimeout(() => map.invalidateSize(), 0);
  }, [businesses, mappedBusinesses.length, mapReady]);

  return (
    <section className="mt-5 overflow-hidden rounded-3xl border border-black/10 bg-white shadow-sm" aria-label="İşletmelerin harita görünümü">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/5 px-4 py-3">
        <div>
          <h2 className="font-extrabold text-[#17211f]">Haritadaki işletmeler</h2>
          <p className="mt-1 text-xs text-black/55">{mappedBusinesses.length} işletmenin konumu gösteriliyor</p>
        </div>
        <span className="text-xs font-semibold text-[#174f40]">📍 OpenStreetMap</span>
      </div>
      {mapError ? (
        <div role="alert" className="p-6 text-sm text-red-700">{mapError} Harita yüklenemedi; liste görünümünü kullanmaya devam edebilirsiniz.</div>
      ) : mappedBusinesses.length === 0 ? (
        <div className="p-6 text-sm text-black/60">Seçili filtrelere uygun koordinatlı işletme bulunamadı. Koordinatı olmayan işletmeler liste görünümünde gösterilir.</div>
      ) : (
        <div ref={containerRef} className="yoldas-business-map" role="application" aria-label="İşletme konumlarını gösteren etkileşimli harita" />
      )}
      <p className="border-t border-black/5 px-4 py-2 text-xs text-black/50">Harita verileri © OpenStreetMap katkıda bulunanlar. Konumu eksik işletmeler listede gösterilmeye devam eder.</p>
    </section>
  );
}
