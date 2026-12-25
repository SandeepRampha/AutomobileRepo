import { WireWheelLoader } from "@/components/WireWheelLoader";

export default function VehicleLoading() {
  return (
    <WireWheelLoader
      label="Opening Chassis Dossier"
      sublabel="Retrieving Provenance Ledger"
      size={72}
    />
  );
}
