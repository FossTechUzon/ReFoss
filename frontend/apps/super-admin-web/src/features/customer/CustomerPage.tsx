import { useState } from "react";
import type { CustomerTabId } from "../../app/navigation";
import type { AuthenticatedUser } from "../auth/LoginPage";
import { CustomerBookingPage } from "./CustomerBookingPage";
import { ReossLandingPage } from "./ReossLandingPage";

export interface CustomerPageProps {
  activeTab: CustomerTabId;
  currentUser: AuthenticatedUser | null;
  onNavigateToBooking: () => void;
}

export function CustomerPage({ activeTab, currentUser, onNavigateToBooking }: CustomerPageProps) {
  const [selectedRoomId, setSelectedRoomId] = useState<string | undefined>(undefined);

  if (activeTab === "booking") {
    return <CustomerBookingPage initialRoomId={selectedRoomId} currentUser={currentUser} />;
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
