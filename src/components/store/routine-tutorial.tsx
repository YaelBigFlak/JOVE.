import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Volume2, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import modelWithProducts from "@/assets/jove-modelo-productos.jpg";

const steps = [
  {
    title: "Limpia con suavidad",
    short: "Masajea el limpiador sobre el rostro húmedo y enjuaga.",
    narration:
      "Hola, soy tu guía JOVE. Humedece tu rostro, aplica una pequeña cantidad de gel limpiador y masajea con movimientos circulares suaves. Después, enjuaga con abundante agua y seca sin frotar.",
  },
  {
    title: "Aplica el sérum",
    short: "Reparte dos o tres gotas con las yemas, sin frotar.",
    narration:
      "Con la piel limpia, aplica dos o tres gotas de sérum sobre el rostro. Repártelo con las yemas de los dedos mediante toques suaves, sin frotar, y espera unos segundos antes del siguiente paso.",
  },
  {
    title: "Hidrata y protege",
    short: "Aplica la crema en rostro y cuello; por la mañana, usa protector solar.",
    narration:
      "Termina con la crema hidratante. Masajea suavemente sobre rostro y cuello hasta que se absorba. Si realizas tu rutina por la mañana, el último paso es aplicar protector solar.",
  },
] as const;

export function RoutineTutorial({ page = false }: { page?: boolean }) {
  const [current, setCurrent] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [speechError, setSpeechError] = useState(false);
  const step = steps[current] ?? steps[0];
  const Heading = page ? "h1" : "h2";

  useEffect(() => {
    const supported = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
    setSpeechSupported(supported);
    return () => {
      if (supported) window.speechSynthesis.cancel();
    };
  }, []);

  const stop = () => {
    if (speechSupported) window.speechSynthesis.cancel();
    setSpeaking(false);
  };

  const goTo = (index: number) => {
    stop();
    setSpeechError(false);
    setCurrent(Math.max(0, Math.min(index, steps.length - 1)));
  };

  const toggleNarration = () => {
    if (speaking) {
      stop();
      return;
    }
    if (!speechSupported) return;
    setSpeechError(false);
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(step.narration);
    utterance.lang = "es-MX";
    utterance.rate = 0.94;
    const spanishVoice = window.speechSynthesis
      .getVoices()
      .find((voice) => voice.lang.toLocaleLowerCase().startsWith("es"));
    if (spanishVoice) utterance.voice = spanishVoice;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = (event) => {
      setSpeaking(false);
      if (event.error !== "interrupted" && event.error !== "canceled") setSpeechError(true);
    };
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <section className="tutorial-section" aria-labelledby={page ? "tutorial-page-title" : "tutorial-home-title"}>
      <div className="container-jove tutorial-layout">
        <div className="tutorial-copy">
          <span className="small-label">APRENDE CON JOVE</span>
          <Heading id={page ? "tutorial-page-title" : "tutorial-home-title"}>
            Tu rutina, <em>paso a paso.</em>
          </Heading>
          <p>
            Nuestra modelo te acompaña en una rutina esencial. Escucha la explicación o sigue cada
            indicación a tu ritmo.
          </p>
          <ol className="tutorial-steps">
            {steps.map((item, index) => (
              <li key={item.title}>
                <span>0{index + 1}</span>
                <div>
                  <strong>{item.title}</strong>
                  <p>{item.short}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="tutorial-experience">
          <div className={speaking ? "tutorial-model is-speaking" : "tutorial-model"}>
            <img
              src={modelWithProducts}
              alt="Modelo JOVE que acompaña la explicación de la rutina facial"
              loading={page ? "eager" : "lazy"}
              width={1200}
              height={1504}
            />
            <div className="tutorial-now" aria-live="polite">
              <span>PASO 0{current + 1} DE 0{steps.length}</span>
              <strong>{step.title}</strong>
              <p>{step.short}</p>
            </div>
          </div>
          <div className="tutorial-controls">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Paso anterior"
              title="Paso anterior"
              disabled={current === 0}
              onClick={() => goTo(current - 1)}
            >
              <ArrowLeft />
            </Button>
            <Button
              variant="outline"
              className="tutorial-listen"
              onClick={toggleNarration}
              disabled={!speechSupported}
              aria-label={speaking ? "Detener narración" : `Escuchar explicación del paso ${current + 1}`}
            >
              {speaking ? <Square /> : <Volume2 />}
              {speaking ? "Detener narración" : "Escuchar este paso"}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Siguiente paso"
              title="Siguiente paso"
              disabled={current === steps.length - 1}
              onClick={() => goTo(current + 1)}
            >
              <ArrowRight />
            </Button>
          </div>
          <p className="tutorial-sound-note">
            <Volume2 size={14} />
            {speechError
              ? "No pudimos iniciar la voz en este dispositivo; puedes seguir los pasos escritos."
              : speechSupported
                ? "Narración en español generada por la voz de tu dispositivo."
                : "La narración no está disponible en este navegador; puedes seguir los pasos escritos."}
          </p>
        </div>
      </div>
    </section>
  );
}
