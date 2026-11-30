import { createFileRoute } from "@tanstack/react-router";
import { RoutineTutorial } from "@/components/store/routine-tutorial";
import { meta } from "@/lib/store";

export const Route = createFileRoute("/tutorial")({
  head: () =>
    meta(
      "Tutorial de aplicación",
      "Aprende a aplicar tu rutina facial JOVE paso a paso: limpieza, sérum, hidratación y protección solar, con una guía narrada en español.",
    ),
  component: TutorialPage,
});

function TutorialPage() {
  return <RoutineTutorial page />;
}
