import React, { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  getRelatedVehicles,
  getVehicleBySlug,
  VEHICLES,
} from "@/data/vehicles";
import { VehicleDetailClient } from "@/components/VehicleDetailClient";
import { WireWheelLoader } from "@/components/WireWheelLoader";

export function generateStaticParams() {
  return VEHICLES.map((vehicle) => ({ slug: vehicle.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const vehicle = getVehicleBySlug(slug);
  if (!vehicle) {
    return { title: "Motorcar Not Found — Driveline" };
  }
  return {
    title: `${vehicle.fullName} — Driveline`,
    description: vehicle.headline,
  };
}

export default async function VehicleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const vehicle = getVehicleBySlug(slug);
  if (!vehicle) {
    notFound();
  }

  const relatedVehicles = getRelatedVehicles(vehicle.slug, 3);

  return (
    <Suspense
      fallback={
        <WireWheelLoader
          label="Opening Chassis Dossier"
          sublabel="Retrieving Provenance Ledger"
          size={72}
        />
      }
    >
      <VehicleDetailClient
        vehicle={vehicle}
        relatedVehicles={relatedVehicles}
      />
    </Suspense>
  );
}
