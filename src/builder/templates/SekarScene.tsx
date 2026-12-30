import { useRef, useState, useEffect } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import "./SekarScene.css";

import { SEKAR_LAYERS, SEKAR_OPENING, isBuiltInSekarScene } from "./SekarScene.data";
const safe = (src?: string) =>
  src && (/^https?:\/\//i.test(src) || /^\/(?!\/)/.test(src)) ? src : undefined;

/** Separate transparent objects; the old flattened demo URL upgrades at render time. */
export function SekarScene({
  image,
  gates = false,
  entering = false,
  onReady,
}: {
  image?: string;
  gates?: boolean;
  entering?: boolean;
  onReady?: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { amount: 0.05 });
  const reduced = useReducedMotion();
  const custom = !isBuiltInSekarScene(image);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const images = [...(ref.current?.querySelectorAll("img") ?? [])];
    let notified = false;
    let readyTimer: ReturnType<typeof setTimeout> | undefined;
    const update = () => {
      if (!notified && images.every((img) => img.complete)) {
        notified = true;
        setReady(true);
        if (onReady) readyTimer = setTimeout(onReady, reduced ? 0 : gates ? 2300 : 0);
      }
    };
    images.forEach((img) => {
      img.addEventListener("load", update);
      img.addEventListener("error", update);
    });
    update();
    return () => {
      clearTimeout(readyTimer);
      images.forEach((img) => {
        img.removeEventListener("load", update);
        img.removeEventListener("error", update);
      });
    };
  }, [image, gates, onReady, reduced]);
  return (
    <div
      ref={ref}
      className={`sp-scene ${custom ? "sp-scene-custom" : ""}`}
      data-running={visible && !reduced && ready}
      data-ready={ready}
      data-entering={entering}
      role="img"
      aria-label={
        custom
          ? "Foto pilihan mempelai"
          : "Pendopo Jawa dengan gerbang, kamboja, daun pisang dan teratai berlapis"
      }
    >
      <motion.div
        className="sp-scene-camera"
        initial={false}
        animate={{ scale: entering && !reduced ? (custom ? 1.16 : 4.4) : 1 }}
        transition={{
          duration: reduced ? 0 : SEKAR_OPENING.zoomDuration,
          delay: entering && !reduced ? SEKAR_OPENING.zoomDelay : 0,
          ease: [0.55, 0.05, 0.2, 1],
        }}
      >
        {custom ? (
          <img className="sp-scene-custom-photo" src={safe(image)} alt="" />
        ) : (
          <>
            <img
              className="sp-scene-backdrop"
              data-scene-layer="backdrop"
              src={SEKAR_LAYERS.backdrop}
              alt=""
            />
            <div className="sp-scene-haze" data-scene-layer="haze" />
            <div className="sp-scene-building" data-scene-layer="pendopo">
              <img src={SEKAR_LAYERS.pendopo} alt="" />
            </div>
            <div className="sp-scene-water" data-scene-layer="water">
              <span />
              <span />
              <span />
            </div>
            <div className="sp-scene-plant sp-scene-branch-left" data-scene-layer="kamboja-left">
              <img src={SEKAR_LAYERS.branch} alt="" />
            </div>
            <div className="sp-scene-plant sp-scene-branch-right" data-scene-layer="kamboja-right">
              <img src={SEKAR_LAYERS.branch} alt="" />
            </div>
            <div className="sp-scene-plant sp-scene-leaf-one" data-scene-layer="banana-one">
              <img src={SEKAR_LAYERS.leaf} alt="" />
            </div>
            <div className="sp-scene-plant sp-scene-leaf-two" data-scene-layer="banana-two">
              <img src={SEKAR_LAYERS.leaf} alt="" />
            </div>
            <div className="sp-scene-plant sp-scene-leaf-three" data-scene-layer="banana-three">
              <img src={SEKAR_LAYERS.leaf} alt="" />
            </div>
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className={`sp-scene-lotus sp-scene-lotus-${i}`}
                data-scene-layer={`lotus-${i}`}
              >
                <img src={SEKAR_LAYERS.lotus} alt="" />
              </div>
            ))}
            <div className="sp-scene-petals" data-scene-layer="petals">
              {[0, 1, 2, 3, 4].map((i) => (
                <span key={i} />
              ))}
            </div>
            <SekarFloralFrame />
            {gates && (
              <div className="sp-scene-gates" data-scene-layer="gates">
                <motion.div
                  className="sp-scene-door sp-scene-door-left"
                  initial={{ rotateY: 0, x: "0%" }}
                  animate={{ rotateY: entering ? -112 : 0, x: entering ? "-12%" : "0%" }}
                  transition={{
                    duration: reduced ? 0 : SEKAR_OPENING.doorDuration,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <img src={SEKAR_LAYERS.gate} alt="" />
                </motion.div>
                <motion.div
                  className="sp-scene-door sp-scene-door-right"
                  initial={{ rotateY: 0, x: "0%" }}
                  animate={{ rotateY: entering ? 112 : 0, x: entering ? "12%" : "0%" }}
                  transition={{
                    duration: reduced ? 0 : SEKAR_OPENING.doorDuration,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <img src={SEKAR_LAYERS.gate} alt="" />
                </motion.div>
              </div>
            )}
          </>
        )}
      </motion.div>
    </div>
  );
}

export function SekarFloralFrame() {
  return (
    <div className="sp-floral-frame" data-scene-layer="floral-frame" aria-hidden="true">
      {["left", "right"].map((side) => (
        <div className={`sp-floral-corner sp-floral-corner-${side}`} key={side}>
          <img className="sp-corner-spray" src={SEKAR_LAYERS.flowerSpray} alt="" />
          <img className="sp-corner-bloom" src={SEKAR_LAYERS.blossom} alt="" />
        </div>
      ))}
      {["left", "right"].map((side) => (
        <div key={side} className={`sp-flower-bank sp-flower-bank-${side}`}>
          <img className="sp-floral-spray" src={SEKAR_LAYERS.flowerSpray} alt="" />
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={`sp-single-bloom sp-single-bloom-${i}`}>
              <img src={SEKAR_LAYERS.blossom} alt="" />
            </span>
          ))}
        </div>
      ))}
      {[0, 1, 2, 3].map((i) => (
        <div className={`sp-jasmine-strand sp-jasmine-strand-${i}`} key={i}>
          <img src={SEKAR_LAYERS.jasmine} alt="" />
        </div>
      ))}
    </div>
  );
}

/** Each leaf and bloom also remains independently animated outside the landscape. */
export function SekarBotanicalAccent() {
  return (
    <div className="sp-botanical-accent" aria-hidden="true">
      <img className="sp-accent-leaf sp-accent-leaf-one" src={SEKAR_LAYERS.leaf} alt="" />
      <img className="sp-accent-leaf sp-accent-leaf-two" src={SEKAR_LAYERS.leaf} alt="" />
      <img className="sp-accent-branch" src={SEKAR_LAYERS.branch} alt="" />
      <img className="sp-accent-bloom" src={SEKAR_LAYERS.lotus} alt="" />
      <img className="sp-accent-floral-spray" src={SEKAR_LAYERS.flowerSpray} alt="" />
      <img className="sp-accent-single-flower" src={SEKAR_LAYERS.blossom} alt="" />
    </div>
  );
}
