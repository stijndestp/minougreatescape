import PasswordGate from "@/components/PasswordGate";
import StartMenu from "@/components/StartMenu";

export default function Home() {
  return (
    <PasswordGate>
      <StartMenu />
    </PasswordGate>
  );
}
