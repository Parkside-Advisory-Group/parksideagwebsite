"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { photoBlur } from "../lib/photo-blur";

/**
 * The hero still is the LCP image. The loop is attached only after idle,
 * and only on a wide screen with a fine pointer.
 */
export function HeroAmbient() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [showVideo, setShowVideo] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wide = window.matchMedia("(min-width: 1024px)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const saveData = connection?.saveData === true;
    if (reduce || !wide || !fine || saveData) return;

    const start = () => setShowVideo(true);
    const host = window as Window & {
      requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (host.requestIdleCallback) {
      const id = host.requestIdleCallback(start, { timeout: 2000 });
      return () => host.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(start, 1500);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !showVideo) return;
    const webm = document.createElement("source");
    webm.src = "/photos/hero-ambient.webm";
    webm.type = "video/webm";
    const mp4 = document.createElement("source");
    mp4.src = "/photos/hero-ambient.mp4";
    mp4.type = "video/mp4";
    video.append(webm, mp4);
    video.load();
    video.play().catch(() => setPaused(true));
  }, [showVideo]);

  function toggle() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => undefined);
      setPaused(false);
      return;
    }
    video.pause();
    setPaused(true);
  }

  return (
    <>
      <picture>
        <source
          type="image/avif"
          sizes="100vw"
          srcSet="/photos/hero-plant-dusk-800.avif 800w, /photos/hero-plant-dusk-1600.avif 1600w, /photos/hero-plant-dusk-2400.avif 2400w"
        />
        <source
          type="image/webp"
          sizes="100vw"
          srcSet="/photos/hero-plant-dusk-800.webp 800w, /photos/hero-plant-dusk-1600.webp 1600w, /photos/hero-plant-dusk-2400.webp 2400w"
        />
        <Image
          className="hero-still"
          src="/photos/hero-plant-dusk-1600.avif"
          alt=""
          fill
          priority
          unoptimized
          sizes="100vw"
          placeholder="blur"
          blurDataURL={photoBlur["hero-plant-dusk"]}
        />
      </picture>
      {showVideo ? (
        <video
          ref={videoRef}
          className="hero-ambient"
          muted
          loop
          playsInline
          autoPlay
          preload="none"
          poster="/photos/hero-plant-dusk-poster.webp"
          aria-hidden="true"
          tabIndex={-1}
        />
      ) : null}
      {showVideo ? (
        <button type="button" className="hero-pause" onClick={toggle}>
          {paused ? "Play background motion" : "Pause background motion"}
        </button>
      ) : null}
    </>
  );
}
