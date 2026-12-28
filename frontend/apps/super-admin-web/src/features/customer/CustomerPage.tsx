import { useState } from "react";
import type { CustomerTabId } from "../../app/navigation";
import { CustomerBookingPage } from "./CustomerBookingPage";
import { ReossLandingPage } from "./ReossLandingPage";

export interface CustomerPageProps {
  activeTab: CustomerTabId;
  onNavigateToBooking: () => void;
}

export function CustomerPage({ activeTab, onNavigateToBooking }: CustomerPageProps) {
  const [selectedRoomId, setSelectedRoomId] = useState<string | undefined>(undefined);

  if (activeTab === "booking") {
    return <CustomerBookingPage initialRoomId={selectedRoomId} />;
  }

  return (
    <ReossLandingPage
      onBookNow={(presetRoom) => {
        setSelectedRoomId(presetRoom);
        onNavigateToBooking();
      }}
    />
  );
}
